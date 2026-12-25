#!/usr/bin/env python3
"""Dependency-free Chrome DevTools Protocol QA harness for the Bee Clean static site.

This script is intentionally local QA tooling only. It uses the system Chrome binary,
takes responsive screenshots, collects layout diagnostics, and exercises key browser
interactions without clicking outbound WhatsApp links.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import random
import shutil
import socket
import struct
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

try:
    from PIL import Image, ImageDraw
except Exception:  # pragma: no cover - PIL is present in the target environment
    Image = None
    ImageDraw = None


class WebSocketError(RuntimeError):
    pass


class WebSocket:
    """Minimal RFC6455 client sufficient for local Chrome DevTools endpoints."""

    def __init__(self, url: str, timeout: float = 15.0):
        parsed = urllib.parse.urlsplit(url)
        if parsed.scheme != "ws":
            raise WebSocketError(f"Only ws:// URLs are supported: {url}")
        self.host = parsed.hostname or "127.0.0.1"
        self.port = parsed.port or 80
        self.path = parsed.path or "/"
        if parsed.query:
            self.path += "?" + parsed.query
        self.sock = socket.create_connection((self.host, self.port), timeout=timeout)
        self.sock.settimeout(timeout)
        key = base64.b64encode(os.urandom(16)).decode("ascii")
        request = (
            f"GET {self.path} HTTP/1.1\r\n"
            f"Host: {self.host}:{self.port}\r\n"
            "Upgrade: websocket\r\n"
            "Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            "Sec-WebSocket-Version: 13\r\n"
            "\r\n"
        )
        self.sock.sendall(request.encode("ascii"))
        response = self._read_until(b"\r\n\r\n")
        status = response.split(b"\r\n", 1)[0]
        if b" 101" not in status:
            raise WebSocketError(f"WebSocket upgrade failed: {status!r}")

    def _read_exact(self, count: int) -> bytes:
        data = b""
        while len(data) < count:
            chunk = self.sock.recv(count - len(data))
            if not chunk:
                raise WebSocketError("WebSocket closed unexpectedly")
            data += chunk
        return data

    def _read_until(self, marker: bytes) -> bytes:
        data = b""
        while marker not in data:
            chunk = self.sock.recv(1)
            if not chunk:
                raise WebSocketError("WebSocket closed during handshake")
            data += chunk
            if len(data) > 65536:
                raise WebSocketError("WebSocket handshake too large")
        return data

    def send_text(self, text: str) -> None:
        payload = text.encode("utf-8")
        length = len(payload)
        first = 0x81  # FIN + text frame
        mask_bit = 0x80
        if length < 126:
            header = struct.pack("!BB", first, mask_bit | length)
        elif length < (1 << 16):
            header = struct.pack("!BBH", first, mask_bit | 126, length)
        else:
            header = struct.pack("!BBQ", first, mask_bit | 127, length)
        mask = os.urandom(4)
        masked = bytes(byte ^ mask[index % 4] for index, byte in enumerate(payload))
        self.sock.sendall(header + mask + masked)

    def _send_pong(self, payload: bytes) -> None:
        length = len(payload)
        first = 0x8A  # FIN + pong
        mask_bit = 0x80
        if length < 126:
            header = struct.pack("!BB", first, mask_bit | length)
        else:
            header = struct.pack("!BBH", first, mask_bit | 126, length)
        mask = os.urandom(4)
        masked = bytes(byte ^ mask[index % 4] for index, byte in enumerate(payload))
        self.sock.sendall(header + mask + masked)

    def recv_text(self) -> str:
        message = b""
        message_opcode = None
        while True:
            first, second = self._read_exact(2)
            fin = bool(first & 0x80)
            opcode = first & 0x0F
            masked = bool(second & 0x80)
            length = second & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._read_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._read_exact(8))[0]
            mask = self._read_exact(4) if masked else b""
            payload = self._read_exact(length) if length else b""
            if masked:
                payload = bytes(byte ^ mask[index % 4] for index, byte in enumerate(payload))

            if opcode == 0x9:  # ping
                self._send_pong(payload)
                continue
            if opcode == 0x8:  # close
                raise WebSocketError("WebSocket close frame received")
            if opcode in (0x0, 0x1, 0x2):
                if opcode != 0x0:
                    message_opcode = opcode
                    message = b""
                message += payload
                if fin:
                    if message_opcode == 0x1:
                        return message.decode("utf-8")
                    raise WebSocketError("Unexpected binary WebSocket message")
                continue
            raise WebSocketError(f"Unsupported WebSocket opcode {opcode}")

    def close(self) -> None:
        try:
            self.sock.close()
        except Exception:
            pass


class CDPClient:
    def __init__(self, websocket_url: str):
        self.ws = WebSocket(websocket_url)
        self.next_id = 1
        self.events: list[dict[str, Any]] = []

    def cmd(self, method: str, params: dict[str, Any] | None = None, timeout: float = 30.0) -> dict[str, Any]:
        command_id = self.next_id
        self.next_id += 1
        self.ws.send_text(json.dumps({"id": command_id, "method": method, "params": params or {}}))
        deadline = time.time() + timeout
        while time.time() < deadline:
            message = json.loads(self.ws.recv_text())
            if message.get("id") == command_id:
                if "error" in message:
                    raise RuntimeError(f"{method}: {message['error']}")
                return message.get("result", {})
            self.events.append(message)
        raise TimeoutError(f"Timed out waiting for {method}")

    def drain_events(self) -> list[dict[str, Any]]:
        events, self.events = self.events, []
        return events


class BrowserSession:
    def __init__(self, url: str, width: int, height: int, mobile: bool = False, reduced_motion: bool = False):
        self.url = url
        self.width = width
        self.height = height
        self.mobile = mobile
        self.reduced_motion = reduced_motion
        self.port = random.randint(9400, 9899)
        self.profile = tempfile.mkdtemp(prefix="beeclean-chrome-")
        self.process: subprocess.Popen[Any] | None = None
        self.client: CDPClient | None = None

    def __enter__(self) -> "BrowserSession":
        chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable")
        if not chrome:
            raise RuntimeError("google-chrome is not installed")
        command = [
            chrome,
            "--headless=new",
            f"--remote-debugging-port={self.port}",
            f"--user-data-dir={self.profile}",
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-background-networking",
            "--disable-extensions",
            "--disable-sync",
            "--metrics-recording-only",
            "--mute-audio",
            "--force-color-profile=srgb",
            "--hide-scrollbars",
            f"--window-size={self.width},{self.height}",
            "about:blank",
        ]
        self.process = subprocess.Popen(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        deadline = time.time() + 12
        targets = None
        while time.time() < deadline:
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/json/list", timeout=0.5) as response:
                    targets = json.loads(response.read().decode("utf-8"))
                if targets:
                    break
            except Exception:
                time.sleep(0.1)
        if not targets:
            raise RuntimeError("Chrome DevTools endpoint did not start")
        page = next((target for target in targets if target.get("type") == "page"), targets[0])
        self.client = CDPClient(page["webSocketDebuggerUrl"])
        self.cmd("Page.enable")
        self.cmd("Runtime.enable")
        self.cmd("DOM.enable")
        self.cmd("Network.enable")
        self.cmd("Log.enable")
        self.set_viewport(self.width, self.height, self.mobile)
        if self.reduced_motion:
            self.cmd(
                "Emulation.setEmulatedMedia",
                {"features": [{"name": "prefers-reduced-motion", "value": "reduce"}]},
            )
        self.navigate(self.url)
        return self

    def __exit__(self, exc_type: Any, exc: Any, tb: Any) -> None:
        self.close()

    def close(self) -> None:
        if self.client:
            self.client.ws.close()
            self.client = None
        if self.process:
            self.process.terminate()
            try:
                self.process.wait(timeout=3)
            except subprocess.TimeoutExpired:
                self.process.kill()
                self.process.wait(timeout=3)
            self.process = None
        shutil.rmtree(self.profile, ignore_errors=True)

    def cmd(self, method: str, params: dict[str, Any] | None = None, timeout: float = 30.0) -> dict[str, Any]:
        if not self.client:
            raise RuntimeError("Browser is not connected")
        return self.client.cmd(method, params, timeout)

    def set_viewport(self, width: int, height: int, mobile: bool) -> None:
        self.width, self.height, self.mobile = width, height, mobile
        self.cmd(
            "Emulation.setDeviceMetricsOverride",
            {
                "width": width,
                "height": height,
                "deviceScaleFactor": 1,
                "mobile": mobile,
                "screenWidth": width,
                "screenHeight": height,
            },
        )
        self.cmd("Emulation.setTouchEmulationEnabled", {"enabled": mobile})

    def navigate(self, url: str, settle: float = 1.2) -> None:
        self.cmd("Page.navigate", {"url": url})
        deadline = time.time() + 15
        while time.time() < deadline:
            try:
                ready = self.evaluate("document.readyState")
                fonts = self.evaluate("document.fonts ? document.fonts.status : 'loaded'")
                if ready == "complete" and fonts in ("loaded", "loading"):
                    break
            except Exception:
                pass
            time.sleep(0.12)
        time.sleep(settle)

    def evaluate(self, expression: str, timeout: float = 15.0) -> Any:
        result = self.cmd(
            "Runtime.evaluate",
            {
                "expression": expression,
                "returnByValue": True,
                "awaitPromise": True,
                "userGesture": True,
            },
            timeout=timeout,
        )
        if "exceptionDetails" in result:
            details = result["exceptionDetails"]
            text = details.get("text", "JavaScript evaluation failed")
            exception = details.get("exception", {})
            description = exception.get("description", "")
            raise RuntimeError(f"{text}\n{description}")
        return result.get("result", {}).get("value")

    def scroll_to(self, y: float, wait: float = 0.75) -> None:
        self.evaluate(f"window.scrollTo({{top: {int(y)}, left: 0, behavior: 'instant'}}); window.scrollY")
        time.sleep(wait)

    def scroll_selector_into_view(self, selector: str, wait: float = 0.75, block: str = "start") -> float:
        expression = f"""
(() => {{
  const el = document.querySelector({json.dumps(selector)});
  if (!el) return -1;
  el.scrollIntoView({{block: {json.dumps(block)}, behavior: 'instant'}});
  return window.scrollY;
}})()
"""
        y = self.evaluate(expression)
        time.sleep(wait)
        return float(y)

    def screenshot(self, path: Path, full_page: bool = False) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        params: dict[str, Any] = {"format": "png", "captureBeyondViewport": full_page}
        result = self.cmd("Page.captureScreenshot", params, timeout=45)
        path.write_bytes(base64.b64decode(result["data"]))

    def click(self, selector: str, wait: float = 0.25) -> None:
        self.evaluate(
            f"""
(() => {{
  const el = document.querySelector({json.dumps(selector)});
  if (!el) throw new Error('Missing selector: {selector}');
  el.scrollIntoView({{block:'center', behavior:'instant'}});
  el.click();
  return true;
}})()
"""
        )
        time.sleep(wait)

    def focus(self, selector: str) -> None:
        self.evaluate(
            f"""
(() => {{
  const el = document.querySelector({json.dumps(selector)});
  if (!el) throw new Error('Missing selector: {selector}');
  el.focus();
  return document.activeElement === el;
}})()
"""
        )

    def mouse_event(self, event_type: str, x: float, y: float, button: str = "none", buttons: int = 0, click_count: int = 0) -> None:
        params: dict[str, Any] = {"type": event_type, "x": x, "y": y, "button": button, "buttons": buttons}
        if click_count:
            params["clickCount"] = click_count
        self.cmd("Input.dispatchMouseEvent", params)

    def mouse_click_point(self, x: float, y: float, wait: float = 0.25) -> None:
        self.mouse_event("mouseMoved", x, y)
        self.mouse_event("mousePressed", x, y, button="left", buttons=1, click_count=1)
        self.mouse_event("mouseReleased", x, y, button="left", buttons=1, click_count=1)
        time.sleep(wait)

    def mouse_click_selector(self, selector: str, wait: float = 0.25) -> None:
        expression = """
(() => {
  const el = document.querySelector(%s);
  if (!el) throw new Error('Missing selector: %s');
  el.scrollIntoView({block:'center', behavior:'instant'});
  const rect = el.getBoundingClientRect();
  return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2};
})()
""" % (json.dumps(selector), selector)
        point = self.evaluate(expression)
        self.mouse_click_point(point["x"], point["y"], wait=wait)

    def mouse_drag_selector(self, selector: str, start_ratio: float, end_ratio: float, wait: float = 0.25) -> None:
        expression = """
(() => {
  const el = document.querySelector(%s);
  if (!el) throw new Error('Missing selector: %s');
  el.scrollIntoView({block:'center', behavior:'instant'});
  const rect = el.getBoundingClientRect();
  return {
    start: {x: rect.left + rect.width * %s, y: rect.top + rect.height / 2},
    end: {x: rect.left + rect.width * %s, y: rect.top + rect.height / 2}
  };
})()
""" % (json.dumps(selector), selector, start_ratio, end_ratio)
        points = self.evaluate(expression)
        start = points["start"]
        end = points["end"]
        self.mouse_event("mouseMoved", start["x"], start["y"])
        self.mouse_event("mousePressed", start["x"], start["y"], button="left", buttons=1, click_count=1)
        self.mouse_event("mouseMoved", end["x"], end["y"], buttons=1)
        self.mouse_event("mouseReleased", end["x"], end["y"], button="left", buttons=1, click_count=1)
        time.sleep(wait)

    def key(self, key: str, code: str, windows_key_code: int, wait: float = 0.15) -> None:
        for event_type in ("keyDown", "keyUp"):
            self.cmd(
                "Input.dispatchKeyEvent",
                {
                    "type": event_type,
                    "key": key,
                    "code": code,
                    "windowsVirtualKeyCode": windows_key_code,
                    "nativeVirtualKeyCode": windows_key_code,
                },
            )
        time.sleep(wait)

    def tab(self) -> None:
        self.key("Tab", "Tab", 9, wait=0.12)

    def enter(self) -> None:
        self.key("Enter", "Enter", 13, wait=0.2)

    def escape(self) -> None:
        self.key("Escape", "Escape", 27, wait=0.2)

    def arrow_right(self) -> None:
        self.key("ArrowRight", "ArrowRight", 39, wait=0.15)

    def home(self) -> None:
        self.key("Home", "Home", 36, wait=0.15)

    def end(self) -> None:
        self.key("End", "End", 35, wait=0.15)

    def fill(self, selector: str, value: str) -> None:
        self.evaluate(
            f"""
(() => {{
  const el = document.querySelector({json.dumps(selector)});
  if (!el) throw new Error('Missing selector: {selector}');
  el.focus();
  el.value = {json.dumps(value)};
  el.dispatchEvent(new Event('input', {{bubbles:true}}));
  el.dispatchEvent(new Event('change', {{bubbles:true}}));
  return el.value;
}})()
"""
        )

    def console_entries(self) -> list[dict[str, Any]]:
        if not self.client:
            return []
        entries = []
        for event in self.client.events:
            method = event.get("method")
            if method == "Runtime.consoleAPICalled":
                params = event.get("params", {})
                entries.append(
                    {
                        "type": params.get("type"),
                        "text": " ".join(str(arg.get("value", arg.get("description", ""))) for arg in params.get("args", [])),
                    }
                )
            elif method == "Runtime.exceptionThrown":
                details = event.get("params", {}).get("exceptionDetails", {})
                entries.append({"type": "exception", "text": details.get("text", ""), "description": details.get("exception", {}).get("description", "")})
            elif method == "Log.entryAdded":
                entry = event.get("params", {}).get("entry", {})
                entries.append({"type": entry.get("level"), "text": entry.get("text", ""), "source": entry.get("source", "")})
        return entries


def selector_expression() -> str:
    return r"""
function qaSelector(el) {
  if (!el || !el.tagName) return '';
  if (el.id) return '#' + CSS.escape(el.id);
  const parts = [];
  let node = el;
  while (node && node.nodeType === 1 && parts.length < 5) {
    let part = node.tagName.toLowerCase();
    if (node.classList.length) part += '.' + [...node.classList].slice(0, 3).map(CSS.escape).join('.');
    const parent = node.parentElement;
    if (parent) {
      const siblings = [...parent.children].filter((child) => child.tagName === node.tagName);
      if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(node) + 1})`;
    }
    parts.unshift(part);
    node = parent;
  }
  return parts.join(' > ');
}
"""


def layout_diagnostics_js() -> str:
    return """
(() => {
""" + selector_expression() + r"""
  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;
  const visible = (el) => {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return style.visibility !== 'hidden' && style.display !== 'none' && rect.width > 0 && rect.height > 0;
  };
  const overflow = [...document.querySelectorAll('body *')]
    .filter(visible)
    .map((el) => {
      const rect = el.getBoundingClientRect();
      return {selector: qaSelector(el), left: rect.left, right: rect.right, width: rect.width, text: (el.textContent || '').trim().slice(0, 80)};
    })
    .filter((item) => item.left < -1 || item.right > viewportW + 1)
    .slice(0, 80);
  const sections = [...document.querySelectorAll('main section[id], footer')].map((el) => {
    const rect = el.getBoundingClientRect();
    return {
      id: el.id || el.tagName.toLowerCase(),
      selector: qaSelector(el),
      top: rect.top + scrollY,
      height: rect.height,
      width: rect.width,
      className: el.className
    };
  });
  const tapTargets = [...document.querySelectorAll('a, button, summary, [role="slider"], input, select, textarea')]
    .filter(visible)
    .map((el) => {
      const rect = el.getBoundingClientRect();
      return {selector: qaSelector(el), width: rect.width, height: rect.height, inlineText: el.tagName === 'A' && ['P', 'FIGCAPTION'].includes(el.parentElement?.tagName || ''), text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 60)};
    })
    .filter((item) => !item.inlineText && (item.width < 24 || item.height < (matchMedia('(pointer: coarse)').matches ? 44 : 24)))
    .slice(0, 100);
  const images = [...document.images].map((img) => {
    const rect = img.getBoundingClientRect();
    return {
      src: img.currentSrc || img.src,
      alt: img.alt,
      renderedWidth: Math.round(rect.width),
      renderedHeight: Math.round(rect.height),
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      complete: img.complete,
      ratio: rect.width ? +(img.naturalWidth / rect.width).toFixed(2) : null
    };
  });
  const headings = [...document.querySelectorAll('h1,h2,h3')].map((el) => {
    const style = getComputedStyle(el);
    return {
      level: el.tagName,
      text: (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 110),
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      fontStyle: style.fontStyle,
      lineHeight: style.lineHeight
    };
  });
  const fixed = [...document.querySelectorAll('body *')].filter((el) => getComputedStyle(el).position === 'fixed').map((el) => {
    const rect = el.getBoundingClientRect();
    return {selector: qaSelector(el), top: rect.top, bottom: rect.bottom, height: rect.height, width: rect.width, hidden: el.hidden};
  });
  const navLinks = [...document.querySelectorAll('.nav__list a')].map((el) => {
    const rect = el.getBoundingClientRect();
    return {text: (el.textContent || '').trim(), width: rect.width, height: rect.height, display: getComputedStyle(el).display};
  });
  return {
    viewport: {width: viewportW, height: viewportH, mobile: matchMedia('(pointer: coarse)').matches},
    document: {scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight, clientWidth: document.documentElement.clientWidth},
    horizontalOverflow: document.documentElement.scrollWidth > viewportW + 1,
    overflow,
    sections,
    tapTargets,
    images,
    headings,
    fixed,
    navLinks,
    counts: {
      h1: document.querySelectorAll('h1').length,
      h2: document.querySelectorAll('h2').length,
      buttons: document.querySelectorAll('button').length,
      links: document.querySelectorAll('a').length,
      duplicateIds: [...document.querySelectorAll('[id]')].map((el) => el.id).filter((id, index, arr) => arr.indexOf(id) !== index).length
    }
  };
})()
"""


def link_inventory_js() -> str:
    return """
(() => {
""" + selector_expression() + r"""
  return [...document.querySelectorAll('a[href]')].map((a) => ({
    selector: qaSelector(a),
    href: a.getAttribute('href'),
    absoluteHref: a.href,
    text: (a.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 100),
    target: a.target || '',
    rel: a.rel || '',
    internalTargetExists: a.getAttribute('href')?.startsWith('#') ? Boolean(document.querySelector(a.getAttribute('href'))) : null
  }));
})()
"""


def interaction_state_js() -> str:
    return """
(() => ({
  devisState: document.querySelector('[data-devis]')?.getAttribute('data-state'),
  devisInert: document.querySelector('[data-devis]')?.inert,
  devisLines: [...document.querySelectorAll('.devis__line')].map((li) => ({
    key: li.dataset.key,
    text: li.querySelector('.devis__line-text')?.textContent || '',
    count: li.querySelector('[data-line-count]')?.textContent || ''
  })),
  total: document.querySelector('[data-devis-total]')?.textContent || '',
  totalLabel: document.querySelector('[data-devis-total]')?.previousElementSibling?.textContent || '',
  status: document.querySelector('[data-devis-status]')?.textContent || '',
  whatsappHref: document.querySelector('[data-devis-whatsapp]')?.href || '',
  pillHidden: document.querySelector('[data-devis-pill]')?.hidden,
  pillText: (document.querySelector('[data-devis-pill]')?.textContent || '').trim().replace(/\\s+/g, ' '),
  qty: Object.fromEntries([...document.querySelectorAll('[data-item]')].map((row) => [row.dataset.key, row.querySelector('[data-qty-value]')?.textContent || ''])),
  callbackVisible: !document.querySelector('[data-devis-view="callback"]')?.hidden,
  callbackSuccessVisible: !document.querySelector('[data-devis-callback-success]')?.hidden,
  callbackWhatsappHref: document.querySelector('[data-devis-callback-whatsapp]')?.href || '',
  contactErrorVisible: !document.querySelector('[data-contact-error]')?.hidden,
  contactSuccessVisible: !document.querySelector('[data-contact-success]')?.hidden,
  contactFormHidden: document.querySelector('[data-contact-form]')?.hidden,
  contactWhatsappHref: document.querySelector('[data-contact-whatsapp]')?.href || '',
  mobileNavExpanded: document.querySelector('[data-nav-toggle]')?.getAttribute('aria-expanded'),
  mobileNavHidden: document.querySelector('[data-mobile-nav]')?.hidden,
  mobileNavInert: document.querySelector('[data-mobile-nav]')?.inert,
  bodyOverflow: document.body.style.overflow || '',
  chronique: {
    pinned: document.querySelector('[data-chronique]')?.classList.contains('is-pinned'),
    roman: document.querySelector('[data-chronique-roman]')?.textContent || '',
    current: document.querySelector('[data-chronique-current]')?.textContent || '',
    activeAct: [...document.querySelectorAll('[data-act]')].findIndex((act) => act.classList.contains('is-active')),
    fillProgress: document.querySelector('[data-chronique-fill]')?.style.getPropertyValue('--progress') || ''
  },
  compareValue: document.querySelector('[data-compare-handle]')?.getAttribute('aria-valuenow'),
  comparePos: document.querySelector('.compare__frame')?.style.getPropertyValue('--pos') || '',
  faq: [...document.querySelectorAll('.faq__item')].map((item) => ({
    expanded: item.querySelector('.faq__q')?.getAttribute('aria-expanded'),
    open: item.querySelector('.faq__a')?.classList.contains('is-open') || false,
    hidden: item.querySelector('.faq__a')?.hidden
  }))
}))()
"""


def save_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def make_contact_sheet(images: list[Path], output: Path, tile_width: int = 430) -> None:
    if Image is None or not images:
        return
    tiles = []
    label_height = 28
    for path in images:
        if not path.exists():
            continue
        try:
            image = Image.open(path).convert("RGB")
        except Exception:
            continue
        scale = tile_width / image.width
        tile_height = max(1, round(image.height * scale))
        image = image.resize((tile_width, tile_height))
        canvas = Image.new("RGB", (tile_width, tile_height + label_height), "white")
        canvas.paste(image, (0, label_height))
        draw = ImageDraw.Draw(canvas)
        draw.rectangle((0, 0, tile_width, label_height), fill=(22, 22, 22))
        draw.text((8, 7), path.stem, fill=(249, 190, 0))
        tiles.append(canvas)
    if not tiles:
        return
    width = tile_width * 2
    rows = (len(tiles) + 1) // 2
    row_heights = []
    for row in range(rows):
        row_heights.append(max(tile.height for tile in tiles[row * 2 : row * 2 + 2]))
    height = sum(row_heights)
    sheet = Image.new("RGB", (width, height), (242, 239, 231))
    y = 0
    index = 0
    for row_height in row_heights:
        for column in range(2):
            if index >= len(tiles):
                break
            sheet.paste(tiles[index], (column * tile_width, y))
            index += 1
        y += row_height
    output.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(output, quality=87, optimize=True)


def scan(args: argparse.Namespace) -> None:
    out = Path(args.out)
    widths = [1440, 1280, 768, 390, 360]
    report: dict[str, Any] = {"url": args.url, "widths": {}, "created": time.strftime("%Y-%m-%d %H:%M:%S")}
    for width in widths:
        height = 940 if width >= 768 else 844
        mobile = width <= 768
        with BrowserSession(args.url, width, height, mobile=mobile) as browser:
            key = str(width)
            print(f"Scanning {width}px…")
            initial_diagnostics = browser.evaluate(layout_diagnostics_js())
            links = browser.evaluate(link_inventory_js())
            browser.scroll_to(0, wait=1.8)
            viewport_shot = out / key / "00-viewport-top.png"
            browser.screenshot(viewport_shot)
            section_shots = []
            sections = initial_diagnostics["sections"]
            for index, section in enumerate(sections, start=1):
                section_id = section["id"]
                safe = "".join(char if char.isalnum() or char in "-_" else "-" for char in section_id)
                browser.scroll_to(max(0, section["top"] - (70 if width >= 768 else 58)), wait=1.5)
                shot = out / key / f"{index:02d}-{safe}-start.png"
                browser.screenshot(shot)
                section_shots.append(shot)
                if section["height"] > height * 1.35:
                    bottom = max(0, section["top"] + section["height"] - height + 24)
                    browser.scroll_to(bottom, wait=1.5)
                    end_shot = out / key / f"{index:02d}-{safe}-end.png"
                    browser.screenshot(end_shot)
                    section_shots.append(end_shot)
            make_contact_sheet([viewport_shot] + section_shots, out / key / f"contact-sheet-{key}.jpg")
            # Les captures sautent directement d'une section à l'autre. Cette passe
            # continue reproduit davantage le défilement réel et déclenche les reveals
            # intermédiaires avant le diagnostic final.
            scroll_height = int(browser.evaluate("document.documentElement.scrollHeight") or 0)
            step = max(240, int(height * 0.7))
            for y in range(0, scroll_height, step):
                browser.scroll_to(y, wait=0.08)
            browser.scroll_to(scroll_height, wait=0.25)
            browser.scroll_to(0, wait=0.8)
            diagnostics = browser.evaluate(layout_diagnostics_js())
            report["widths"][key] = {
                "viewport": {"width": width, "height": height, "mobile": mobile},
                "diagnostics": diagnostics,
                "links": links,
                "console": browser.console_entries(),
                "screenshots": [str(path) for path in [viewport_shot] + section_shots],
                "contactSheet": str(out / key / f"contact-sheet-{key}.jpg"),
            }
    save_json(out / "scan-report.json", report)
    print(f"Scan report written to {out / 'scan-report.json'}")


def wait_for_total(browser: BrowserSession, expected: str, timeout: float = 2.0) -> str:
    deadline = time.time() + timeout
    last = ""
    while time.time() < deadline:
        last = browser.evaluate("document.querySelector('[data-devis-total]')?.textContent || ''")
        if last == expected:
            return last
        time.sleep(0.1)
    return last


def test_estimate_flow(browser: BrowserSession, out: Path, label: str) -> dict[str, Any]:
    results: dict[str, Any] = {"assertions": [], "states": {}}

    def check(name: str, condition: bool, actual: Any = None) -> None:
        results["assertions"].append({"name": name, "pass": bool(condition), "actual": actual})

    browser.scroll_selector_into_view("#carte", wait=1.0)
    # Quantity controls: 3 sofa places × 15 DT, then 2 chairs × 10 DT, then one chair removed.
    for _ in range(3):
        browser.click('[data-key="canape"] [data-qty-inc]', wait=0.08)
    total = wait_for_total(browser, "45 DT")
    state = browser.evaluate(interaction_state_js())
    check("3 sofa places produce a 45 DT total", total == "45 DT", total)
    check("carte quantity output for sofa is 3", state["qty"].get("canape") == "3", state["qty"].get("canape"))

    for _ in range(2):
        browser.click('[data-key="chaise"] [data-qty-inc]', wait=0.08)
    total = wait_for_total(browser, "65 DT")
    check("2 chairs added: total is 65 DT", total == "65 DT", total)

    browser.click('[data-key="chaise"] [data-qty-dec]', wait=0.1)
    total = wait_for_total(browser, "55 DT")
    state = browser.evaluate(interaction_state_js())
    check("chair decrement recalculates total to 55 DT", total == "55 DT", total)
    check("estimate panel contains two active lines", len(state["devisLines"]) == 2, state["devisLines"])
    check(
        "sofa line text is exact",
        any(line["key"] == "canape" and "Salon / canapé 3 places × 15 DT = 45 DT" in line["text"] for line in state["devisLines"]),
        state["devisLines"],
    )
    check(
        "chair line text is exact",
        any(line["key"] == "chaise" and "Chaise : 1 pièce × 10 DT = 10 DT" in line["text"] for line in state["devisLines"]),
        state["devisLines"],
    )
    check("closed estimate panel is inert", state["devisInert"] is True, state["devisInert"])
    generic_whatsapp = browser.evaluate("[...document.querySelectorAll('[data-sticky-whatsapp]')].map((a) => decodeURIComponent(a.href))")
    check("generic WhatsApp entries are prefilled with the hello message", len(generic_whatsapp) >= 2 and all("Bonjour Bee Clean" in href for href in generic_whatsapp), generic_whatsapp)
    decoded = urllib.parse.unquote_plus(state["whatsappHref"])
    check("WhatsApp estimate href includes the 55 DT total", "55 DT" in decoded, decoded[:400])
    check("WhatsApp estimate href includes sofa line", "Salon / canapé" in decoded, decoded[:400])
    browser.screenshot(out / f"{label}-estimate-carte.png")

    browser.click("[data-open-devis]", wait=0.7)
    state = browser.evaluate(interaction_state_js())
    check("estimate panel opens", state["devisState"] in ("docked", "minimized"), state["devisState"])
    check("open estimate panel is not inert", state["devisInert"] is False, state["devisInert"])
    check("devis pill hides while the panel/sheet is open", state["pillHidden"] is True, state["pillHidden"])
    if browser.mobile:
        dialog_semantics = browser.evaluate("(()=>{const el=document.querySelector('[data-devis]');return {role:el?.getAttribute('role'),modal:el?.getAttribute('aria-modal')}})()")
        check(
            "mobile devis sheet exposes dialog semantics",
            dialog_semantics["role"] == "dialog" and dialog_semantics["modal"] == "true",
            dialog_semantics,
        )
        focus_contained = []
        for _ in range(6):
            browser.tab()
            focus_contained.append(browser.evaluate("!!document.activeElement?.closest('[data-devis]')"))
        check("mobile devis sheet contains keyboard focus", all(focus_contained), focus_contained)
    browser.screenshot(out / f"{label}-estimate-panel.png")

    # Exercise line-level controls inside the estimate panel.
    browser.click('.devis__line[data-key="chaise"] [data-line-inc]', wait=0.1)
    total = wait_for_total(browser, "65 DT")
    check("panel line increment recalculates to 65 DT", total == "65 DT", total)
    browser.click('.devis__line[data-key="chaise"] [data-line-dec]', wait=0.1)
    total = wait_for_total(browser, "55 DT")
    check("panel line decrement recalculates to 55 DT", total == "55 DT", total)

    # Removal at zero.
    for _ in range(1):
        browser.click('[data-key="chaise"] [data-qty-dec]', wait=0.1)
    total = wait_for_total(browser, "45 DT")
    state = browser.evaluate(interaction_state_js())
    check("removing final chair deletes its line", all(line["key"] != "chaise" for line in state["devisLines"]), state["devisLines"])

    # Mixed fixed-price and « à partir de » lines must remain explicit in the panel and WhatsApp copy.
    for key in ("tetelit", "lustres", "rideaux", "voiture"):
        browser.click(f'[data-key="{key}"] [data-qty-inc]', wait=0.08)
    total = wait_for_total(browser, "260 DT")
    time.sleep(0.85)
    range_state = browser.evaluate(interaction_state_js())
    range_texts = [line["text"] for line in range_state["devisLines"]]
    check("mixed range and fixed estimate total is 260 DT", total == "260 DT", total)
    check("range-priced lines stay explicit", "Tête de lit — à partir de 30 DT" in range_texts and "Lustres — à partir de 30 DT" in range_texts, range_texts)
    check("surface and fixed lines remain exact", "Rideaux : 1 m² × 5 DT = 5 DT" in range_texts and "Intérieur voiture complet — 150 DT" in range_texts, range_texts)
    check("mixed estimate total label says à partir de", range_state["totalLabel"] == "Total à partir de", range_state["totalLabel"])
    decoded_range = urllib.parse.unquote_plus(range_state["whatsappHref"])
    check("WhatsApp mixed estimate keeps à partir de total", "Total à partir de : 260 DT" in decoded_range, decoded_range[:600])
    results["states"]["estimate"] = state
    results["states"]["mixedEstimate"] = range_state
    browser.escape()
    time.sleep(0.45)
    closed_state = browser.evaluate(interaction_state_js())
    check("estimate panel is inert again after Escape", closed_state["devisInert"] is True and closed_state["devisState"] == "docked-out", {"state": closed_state["devisState"], "inert": closed_state["devisInert"]})
    return results


def test_faq_compare_chronique(browser: BrowserSession, out: Path, label: str) -> dict[str, Any]:
    results: dict[str, Any] = {"assertions": [], "states": {}}

    def check(name: str, condition: bool, actual: Any = None) -> None:
        results["assertions"].append({"name": name, "pass": bool(condition), "actual": actual})

    # Comparison slider keyboard interaction.
    browser.scroll_selector_into_view("#preuves", wait=1.8)
    image_state = browser.evaluate("[...document.querySelectorAll('.compare img')].map((img) => ({src: img.currentSrc || img.src, complete: img.complete, natural: img.naturalWidth}))")
    check(
        "comparison images load when the section is revealed",
        len(image_state) == 8 and all(img["complete"] and img["natural"] > 0 for img in image_state),
        image_state,
    )
    browser.focus("[data-compare-handle]")
    initial = browser.evaluate("document.querySelector('[data-compare-handle]')?.getAttribute('aria-valuenow')")
    browser.arrow_right()
    after_arrow = browser.evaluate("document.querySelector('[data-compare-handle]')?.getAttribute('aria-valuenow')")
    browser.home()
    after_home = browser.evaluate("document.querySelector('[data-compare-handle]')?.getAttribute('aria-valuenow')")
    browser.end()
    after_end = browser.evaluate("document.querySelector('[data-compare-handle]')?.getAttribute('aria-valuenow')")
    check("comparison slider starts at 50", initial == "50", initial)
    check("ArrowRight increments comparison slider", after_arrow == "52", after_arrow)
    check("Home resets comparison slider", after_home == "0", after_home)
    check("End sends comparison slider to 100", after_end == "100", after_end)
    browser.mouse_drag_selector(".compare__frame", 0.8, 0.2, wait=0.35)
    after_drag = browser.evaluate("document.querySelector('[data-compare-handle]')?.getAttribute('aria-valuenow')")
    check("pointer drag updates comparison slider", after_drag.isdigit() and 15 <= int(after_drag) <= 25, after_drag)
    browser.screenshot(out / f"{label}-compare-keyboard.png")

    # FAQ accordion.
    browser.scroll_selector_into_view("#faq", wait=0.8)
    faq_buttons = browser.evaluate("[...document.querySelectorAll('.faq__q')].length")
    if faq_buttons >= 2:
        state = browser.evaluate(interaction_state_js())
        check("first FAQ is open by design", state["faq"][0]["expanded"] == "true" and state["faq"][0]["open"], state["faq"][:2])
        browser.click(".faq__item:nth-of-type(1) .faq__q", wait=0.75)
        state = browser.evaluate(interaction_state_js())
        check("first FAQ closes on activation", state["faq"][0]["expanded"] == "false" and not state["faq"][0]["open"], state["faq"][:2])
        check("closed FAQ is removed from the accessibility tree", state["faq"][0]["hidden"] is True, state["faq"][:2])
        browser.click(".faq__item:nth-of-type(2) .faq__q", wait=0.75)
        state = browser.evaluate(interaction_state_js())
        check("second FAQ opens and first stays closed", state["faq"][1]["expanded"] == "true" and state["faq"][0]["expanded"] == "false", state["faq"][:3])
        check("open FAQ remains exposed to assistive technology", state["faq"][1]["hidden"] is False, state["faq"][:3])
        browser.screenshot(out / f"{label}-faq-open.png")
    else:
        check("FAQ questions are present", False, faq_buttons)

    # Pinned chronique progression.
    browser.scroll_selector_into_view("#chronique", wait=0.8)
    start_state = browser.evaluate(interaction_state_js())["chronique"]
    browser.screenshot(out / f"{label}-chronique-act-1.png")
    browser.evaluate(
        """
(() => {
  const section = document.querySelector('[data-chronique]');
  const top = section.getBoundingClientRect().top + scrollY;
  const scrollable = section.offsetHeight - innerHeight;
  window.scrollTo(0, top + scrollable * 0.52);
  return window.scrollY;
})()
"""
    )
    time.sleep(0.8)
    mid_state = browser.evaluate(interaction_state_js())["chronique"]
    browser.screenshot(out / f"{label}-chronique-mid.png")
    browser.evaluate(
        """
(() => {
  const section = document.querySelector('[data-chronique]');
  const top = section.getBoundingClientRect().top + scrollY;
  const scrollable = section.offsetHeight - innerHeight;
  window.scrollTo(0, top + scrollable * 0.97);
  return window.scrollY;
})()
"""
    )
    time.sleep(0.8)
    end_state = browser.evaluate(interaction_state_js())["chronique"]
    browser.screenshot(out / f"{label}-chronique-end.png")
    check("chronique is pinned when motion is allowed", start_state["pinned"] is True, start_state)
    check("chronique starts on act I", start_state["activeAct"] == 0 and start_state["roman"] == "I", start_state)
    check("chronique advances beyond act I mid-scroll", mid_state["activeAct"] >= 1, {"start": start_state, "mid": mid_state})
    check("chronique reaches act IV near the end", end_state["activeAct"] == 3 and end_state["roman"] == "IV", {"mid": mid_state, "end": end_state})
    results["states"]["chronique"] = {"start": start_state, "mid": mid_state, "end": end_state}
    return results


def test_contact_flow(browser: BrowserSession, out: Path, label: str) -> dict[str, Any]:
    results: dict[str, Any] = {"assertions": [], "states": {}}

    def check(name: str, condition: bool, actual: Any = None) -> None:
        results["assertions"].append({"name": name, "pass": bool(condition), "actual": actual})

    # Service buttons in the atelier section prefill and lead to the contact form.
    browser.scroll_selector_into_view("#atelier", wait=0.8)
    browser.mouse_click_selector('[data-service="Nettoyage résidentiel"]', wait=1.5)
    service_state = browser.evaluate("(()=>({service:document.querySelector('[data-contact-service]')?.value || '',active:document.activeElement?.getAttribute('name') || '',contactTop:Math.abs(document.querySelector('#contact')?.getBoundingClientRect().top || 9999)}))()")
    check("atelier service button preselects the requested service", service_state["service"] == "Nettoyage résidentiel", service_state)
    check("atelier service button moves focus into the contact form", service_state["active"] == "nom" and service_state["contactTop"] < 140, service_state)

    browser.scroll_selector_into_view("#contact", wait=0.8)
    browser.click('[data-contact-form] button[type="submit"]', wait=0.45)
    state = browser.evaluate(interaction_state_js())
    check("empty contact submission shows validation error", state["contactErrorVisible"] is True, state["contactErrorVisible"])
    active = browser.evaluate("document.activeElement?.getAttribute('name') || document.activeElement?.tagName")
    check("empty contact submission focuses the name field", active == "nom", active)
    invalid_flags = browser.evaluate("[...document.querySelectorAll('[data-contact-form] [name=\"nom\"], [data-contact-form] [name=\"telephone\"]')].map((el) => el.getAttribute('aria-invalid') + ':' + (el.getAttribute('aria-describedby') || ''))")
    check("empty contact submission exposes invalid state to assistive technology", invalid_flags == ["true:contact-error", "true:contact-error"], invalid_flags)
    browser.screenshot(out / f"{label}-contact-validation.png")

    browser.fill('[data-contact-form] [name="nom"]', "QA Test")
    browser.fill('[data-contact-form] [name="telephone"]', "abc")
    browser.click('[data-contact-form] button[type="submit"]', wait=0.35)
    state = browser.evaluate(interaction_state_js())
    active = browser.evaluate("document.activeElement?.getAttribute('name') || document.activeElement?.tagName")
    check("invalid contact phone keeps validation error visible", state["contactErrorVisible"] is True and state["contactFormHidden"] is not True, {"error": state["contactErrorVisible"], "hidden": state["contactFormHidden"]})
    check("invalid contact submission focuses the phone field", active == "telephone", active)

    browser.fill('[data-contact-form] [name="telephone"]', "+21600000000")
    browser.fill('[data-contact-form] [name="email"]', "not-an-email")
    browser.click('[data-contact-form] button[type="submit"]', wait=0.35)
    state = browser.evaluate(interaction_state_js())
    active = browser.evaluate("document.activeElement?.getAttribute('name') || document.activeElement?.tagName")
    check("invalid optional email keeps validation error visible", state["contactErrorVisible"] is True and state["contactFormHidden"] is not True, {"error": state["contactErrorVisible"], "hidden": state["contactFormHidden"]})
    check("invalid optional email focuses the email field", active == "email", active)

    browser.fill('[data-contact-form] [name="email"]', "")
    browser.fill('[data-contact-form] [name="message"]', "Test local automatisé — ne pas contacter.")
    browser.click('[data-contact-form] button[type="submit"]', wait=0.65)
    state = browser.evaluate(interaction_state_js())
    check("valid contact submission hides form", state["contactFormHidden"] is True, state["contactFormHidden"])
    check("valid contact submission shows confirmation", state["contactSuccessVisible"] is True, state["contactSuccessVisible"])
    decoded = urllib.parse.unquote_plus(state["contactWhatsappHref"])
    check("contact WhatsApp href is prefilled with test name", "QA Test" in decoded, decoded[:500])
    check("contact WhatsApp href is prefilled with test phone", "+21600000000" in decoded or " 21600000000" in decoded, decoded[:500])
    success_text = browser.evaluate("(document.querySelector('[data-contact-success]')?.textContent || '').trim().replace(/\\s+/g, ' ')")
    check("contact confirmation is explicit that nothing has been sent", "Rien n'est encore parti" in success_text, success_text)
    browser.screenshot(out / f"{label}-contact-success.png")
    results["states"]["contact"] = state | {"successText": success_text}
    return results


def test_callback_flow(browser: BrowserSession, out: Path, label: str) -> dict[str, Any]:
    results: dict[str, Any] = {"assertions": [], "states": {}}

    def check(name: str, condition: bool, actual: Any = None) -> None:
        results["assertions"].append({"name": name, "pass": bool(condition), "actual": actual})

    browser.click("[data-open-devis]", wait=0.5)
    browser.click("[data-devis-callback]", wait=0.5)
    state = browser.evaluate(interaction_state_js())
    check("callback view opens", state["callbackVisible"] is True, state["callbackVisible"])
    browser.screenshot(out / f"{label}-callback-form.png")
    browser.fill('[data-devis-callback-form] [name="nom"]', "QA Test")
    browser.fill('[data-devis-callback-form] [name="telephone"]', "abc")
    browser.click('[data-devis-callback-form] button[type="submit"]', wait=0.35)
    invalid_state = browser.evaluate(interaction_state_js())
    check("invalid callback phone does not show success", invalid_state["callbackSuccessVisible"] is not True, invalid_state["callbackSuccessVisible"])
    callback_invalid = browser.evaluate("document.querySelector('[data-devis-callback-form] [name=\"telephone\"]').getAttribute('aria-invalid')")
    check("invalid callback phone exposes invalid state to assistive technology", callback_invalid == "true", callback_invalid)
    active = browser.evaluate("document.activeElement?.getAttribute('name') || document.activeElement?.tagName")
    check("invalid callback submission focuses the phone field", active == "telephone", active)
    browser.fill('[data-devis-callback-form] [name="telephone"]', "+21600000000")
    browser.click('[data-devis-callback-form] button[type="submit"]', wait=0.5)
    state = browser.evaluate(interaction_state_js())
    success_text = browser.evaluate("(document.querySelector('[data-devis-callback-success]')?.textContent || '').trim().replace(/\\s+/g, ' ')")
    check("callback submission displays success state", state["callbackSuccessVisible"] is True, state["callbackSuccessVisible"])
    active_success = browser.evaluate("document.activeElement?.hasAttribute('data-devis-callback-success')")
    check("callback success receives keyboard focus", active_success is True, active_success)
    check(
        "callback confirmation is explicit that nothing has been sent",
        "Rien n'est encore parti" in success_text and "C'est noté" not in success_text,
        success_text,
    )
    decoded = urllib.parse.unquote_plus(state["callbackWhatsappHref"])
    check("callback WhatsApp href is prefilled with test name", "QA Test" in decoded, decoded[:500])
    check("callback WhatsApp href is prefilled with test phone", "+21600000000" in decoded or " 21600000000" in decoded, decoded[:500])
    check("callback WhatsApp href requests a callback", "être rappelé sous 24 h" in decoded, decoded[:500])
    browser.screenshot(out / f"{label}-callback-success.png")
    results["states"]["callback"] = state | {"successText": success_text}
    browser.escape()
    time.sleep(0.45)
    return results


def test_mobile_navigation(browser: BrowserSession, out: Path, label: str) -> dict[str, Any]:
    results: dict[str, Any] = {"assertions": [], "states": {}}

    def check(name: str, condition: bool, actual: Any = None) -> None:
        results["assertions"].append({"name": name, "pass": bool(condition), "actual": actual})

    browser.scroll_to(0, wait=0.6)
    toggle_visible = browser.evaluate("!!document.querySelector('[data-nav-toggle]') && getComputedStyle(document.querySelector('[data-nav-toggle]')).display !== 'none'")
    check("mobile navigation toggle is visible", toggle_visible is True, toggle_visible)
    browser.mouse_click_selector("[data-nav-toggle]", wait=0.8)
    state = browser.evaluate(interaction_state_js())
    check("mobile menu opens", state["mobileNavExpanded"] == "true" and state["mobileNavHidden"] is False, state)
    check("open mobile menu is not inert", state["mobileNavInert"] is False, state["mobileNavInert"])
    check("mobile menu locks body scroll", state["bodyOverflow"] == "hidden", state["bodyOverflow"])
    hit_test = browser.evaluate("""
(() => {
  const toggle = document.querySelector('[data-nav-toggle]');
  const rect = toggle.getBoundingClientRect();
  const toggleHit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  const lowerHit = document.elementFromPoint(window.innerWidth / 2, window.innerHeight * 0.78);
  return {
    toggleHitIsInside: toggle.contains(toggleHit),
    lowerHitInMobileNav: !!lowerHit?.closest('[data-mobile-nav]'),
    lowerHitClass: lowerHit?.className || lowerHit?.tagName || ''
  };
})()
""")
    check("mobile menu toggle remains clickable above overlay", hit_test["toggleHitIsInside"] is True, hit_test)
    check("mobile menu overlay covers the open estimate panel", hit_test["lowerHitInMobileNav"] is True, hit_test)
    browser.screenshot(out / f"{label}-mobile-nav-open.png")
    browser.evaluate('document.querySelectorAll("[data-mobile-nav] a")[8].focus()')
    browser.tab()
    active = browser.evaluate("document.activeElement.className")
    check("mobile menu keyboard focus wraps from last link to toggle", active == "nav-toggle", active)
    browser.tab()
    active_text = browser.evaluate("document.activeElement.textContent.trim()")
    check("mobile menu keyboard focus continues into navigation links", active_text == "La carte des prestations", active_text)
    browser.escape()
    time.sleep(0.7)
    state = browser.evaluate(interaction_state_js())
    check("Escape closes mobile menu", state["mobileNavExpanded"] == "false", state)
    check("closed mobile menu is inert", state["mobileNavInert"] is True, state["mobileNavInert"])
    browser.mouse_click_selector("[data-nav-toggle]", wait=0.6)
    browser.click('.mobile-nav__list a[href="#carte"]', wait=0.9)
    state = browser.evaluate(interaction_state_js())
    check("mobile menu link closes menu", state["mobileNavExpanded"] == "false", state)
    check("mobile menu navigates to carte hash", browser.evaluate("location.hash") == "#carte", browser.evaluate("location.hash"))
    active_target = browser.evaluate("document.activeElement?.id || ''")
    check("mobile menu activation moves focus to the target section", active_target == "carte", active_target)

    # Landscape / petite hauteur : le menu doit défiler internement puisque le body est verrouillé.
    browser.cmd(
        "Emulation.setDeviceMetricsOverride",
        {"width": 390, "height": 600, "deviceScaleFactor": 2, "mobile": True},
    )
    browser.scroll_to(0, wait=0.25)
    browser.click("[data-nav-toggle]", wait=0.6)
    short_menu = browser.evaluate("""
(() => {
  const nav = document.querySelector('[data-mobile-nav]');
  return {
    clientHeight: nav.clientHeight,
    scrollHeight: nav.scrollHeight,
    overflowY: getComputedStyle(nav).overflowY,
    scrollable: nav.scrollHeight > nav.clientHeight + 1
  };
})()
""")
    check(
        "mobile menu scrolls internally on short viewports",
        short_menu["overflowY"] == "auto" and short_menu["scrollable"] is True,
        short_menu,
    )
    browser.escape()
    time.sleep(0.55)
    browser.cmd(
        "Emulation.setDeviceMetricsOverride",
        {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True},
    )

    results["states"]["mobileNav"] = state
    results["states"]["shortMobileNav"] = short_menu
    return results


def test_responsive_state_sync(browser: BrowserSession, out: Path, label: str) -> dict[str, Any]:
    results: dict[str, Any] = {"assertions": [], "states": {}}

    def check(name: str, condition: bool, actual: Any = None) -> None:
        results["assertions"].append({"name": name, "pass": bool(condition), "actual": actual})

    # Crossing to desktop must close the modal navigation and release the body.
    browser.scroll_to(0, wait=0.3)
    browser.mouse_click_selector("[data-nav-toggle]", wait=0.45)
    browser.cmd(
        "Emulation.setDeviceMetricsOverride",
        {"width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": False},
    )
    time.sleep(0.65)
    wide_nav = browser.evaluate("(()=>({expanded:document.querySelector('[data-nav-toggle]')?.getAttribute('aria-expanded'),overflow:document.body.style.overflow || '',inert:document.querySelector('[data-mobile-nav]')?.inert}))()")
    check(
        "crossing to desktop closes mobile navigation cleanly",
        wide_nav["expanded"] == "false" and wide_nav["overflow"] == "" and wide_nav["inert"] is True,
        wide_nav,
    )

    # Crossing between mobile and desktop must synchronize sheet locking and dialog semantics.
    browser.cmd(
        "Emulation.setDeviceMetricsOverride",
        {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True},
    )
    time.sleep(0.25)
    browser.click("[data-devis-pill]", wait=0.55)
    mobile_sheet = browser.evaluate("(()=>({lock:document.body.classList.contains('devis-sheet-open'),role:document.querySelector('[data-devis]')?.getAttribute('role'),modal:document.querySelector('[data-devis]')?.getAttribute('aria-modal')}))()")
    check(
        "mobile devis sheet locks body and exposes modal dialog semantics",
        mobile_sheet["lock"] is True and mobile_sheet["role"] == "dialog" and mobile_sheet["modal"] == "true",
        mobile_sheet,
    )
    browser.cmd(
        "Emulation.setDeviceMetricsOverride",
        {"width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": False},
    )
    time.sleep(0.35)
    wide_sheet = browser.evaluate("(()=>({lock:document.body.classList.contains('devis-sheet-open'),role:document.querySelector('[data-devis]')?.getAttribute('role'),modal:document.querySelector('[data-devis]')?.getAttribute('aria-modal'),state:document.querySelector('[data-devis]')?.dataset.state}))()")
    check(
        "crossing to desktop removes sheet lock and modal semantics",
        wide_sheet["lock"] is False and wide_sheet["role"] is None and wide_sheet["modal"] is None and wide_sheet["state"] == "docked",
        wide_sheet,
    )
    browser.cmd(
        "Emulation.setDeviceMetricsOverride",
        {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True},
    )
    time.sleep(0.35)
    restored_sheet = browser.evaluate("(()=>({lock:document.body.classList.contains('devis-sheet-open'),role:document.querySelector('[data-devis]')?.getAttribute('role'),modal:document.querySelector('[data-devis]')?.getAttribute('aria-modal')}))()")
    check(
        "crossing back to mobile restores sheet lock and dialog semantics",
        restored_sheet["lock"] is True and restored_sheet["role"] == "dialog" and restored_sheet["modal"] == "true",
        restored_sheet,
    )
    browser.escape()
    time.sleep(0.4)
    results["states"]["responsive"] = {"wideNav": wide_nav, "mobileSheet": mobile_sheet, "wideSheet": wide_sheet, "restoredSheet": restored_sheet}
    return results


def keyboard_audit(browser: BrowserSession, out: Path, label: str) -> dict[str, Any]:
    browser.scroll_to(0, wait=0.5)
    sequence = []
    focus_styles = []
    for index in range(16):
        browser.tab()
        item = browser.evaluate(
            """
(() => {
  const el = document.activeElement;
  if (!el) return null;
  const style = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  return {
    index: %d,
    tag: el.tagName,
    text: (el.textContent || el.getAttribute('aria-label') || el.getAttribute('href') || '').trim().replace(/\\s+/g, ' ').slice(0, 80),
    id: el.id || '',
    className: el.className || '',
    outlineWidth: style.outlineWidth,
    outlineStyle: style.outlineStyle,
    outlineColor: style.outlineColor,
    outlineOffset: style.outlineOffset,
    boxShadow: style.boxShadow,
    rect: {x: rect.x, y: rect.y, width: rect.width, height: rect.height}
  };
})()
""" % (index + 1)
        )
        sequence.append(item)
        if item and item["outlineStyle"] != "none" and item["outlineWidth"] not in ("0px", "0"):
            focus_styles.append(item)
    save_json(out / f"{label}-keyboard-focus.json", {"sequence": sequence})
    browser.screenshot(out / f"{label}-keyboard-focus.png")

    browser.scroll_to(0, wait=0.2)
    browser.focus(".skip-link")
    browser.evaluate("document.querySelector('.skip-link').click()")
    time.sleep(0.35)
    skip_target = browser.evaluate("document.activeElement?.id || document.activeElement?.tagName || ''")

    return {
        "assertions": [
            {
                "name": "keyboard tab sequence reaches interactive elements",
                "pass": len([item for item in sequence if item]) >= 8,
                "actual": sequence,
            },
            {
                "name": "visible outline is present on keyboard-focused elements",
                "pass": len(focus_styles) >= 4,
                "actual": focus_styles[:8],
            },
            {
                "name": "skip link moves focus to the main landmark",
                "pass": skip_target == "main",
                "actual": skip_target,
            },
        ],
        "sequence": sequence,
    }


def performance_audit(browser: BrowserSession) -> dict[str, Any]:
    timing = browser.evaluate(
        """
(async () => {
  const nav = performance.getEntriesByType('navigation')[0];
  const resources = performance.getEntriesByType('resource').map((entry) => ({
    name: entry.name,
    type: entry.initiatorType,
    duration: Math.round(entry.duration),
    transferSize: entry.transferSize || 0,
    encodedBodySize: entry.encodedBodySize || 0,
    decodedBodySize: entry.decodedBodySize || 0
  }));
  const paints = Object.fromEntries(performance.getEntriesByType('paint').map((entry) => [entry.name, Math.round(entry.startTime)]));
  const lcp = await new Promise((resolve) => {
    if (!PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) {
      resolve(null);
      return;
    }
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      resolve(value);
    };
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      if (entries.length) finish(Math.round(entries[entries.length - 1].startTime));
    });
    try {
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (_) {
      finish(null);
    }
    setTimeout(() => finish(null), 120);
  });
  return {
    navigation: nav ? {
      domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
      load: Math.round(nav.loadEventEnd),
      responseEnd: Math.round(nav.responseEnd),
      domInteractive: Math.round(nav.domInteractive),
      transferSize: nav.transferSize || 0,
      encodedBodySize: nav.encodedBodySize || 0
    } : null,
    paints,
    lcp,
    resources,
    totals: {
      count: resources.length,
      transferSize: resources.reduce((sum, entry) => sum + entry.transferSize, 0),
      encodedBodySize: resources.reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      decodedBodySize: resources.reduce((sum, entry) => sum + entry.decodedBodySize, 0)
    }
  };
})()
"""
    )
    try:
        metrics = browser.cmd("Performance.getMetrics")
    except Exception as error:
        metrics = {"error": str(error)}
    return {"timing": timing, "chromeMetrics": metrics}


def semantic_audit(browser: BrowserSession) -> dict[str, Any]:
    return browser.evaluate(
        """
(() => ({
  lang: document.documentElement.lang,
  title: document.title,
  metaDescription: document.querySelector('meta[name="description"]')?.content || '',
  canonical: document.querySelector('link[rel="canonical"]')?.href || '',
  landmarks: {
    header: document.querySelectorAll('header').length,
    nav: document.querySelectorAll('nav').length,
    main: document.querySelectorAll('main').length,
    footer: document.querySelectorAll('footer').length,
    aside: document.querySelectorAll('aside').length
  },
  headings: [...document.querySelectorAll('h1,h2,h3,h4')].map((el) => ({level: el.tagName, text: el.textContent.trim().replace(/\\s+/g, ' ').slice(0, 100)})),
  imagesMissingAlt: [...document.images].filter((img) => !img.hasAttribute('alt')).map((img) => img.src),
  buttonsWithoutNames: [...document.querySelectorAll('button')].filter((button) => !(button.textContent || '').trim() && !button.getAttribute('aria-label') && !button.getAttribute('aria-labelledby')).length,
  inputsWithoutLabels: [...document.querySelectorAll('input,select,textarea')].filter((input) => {
    if (input.getAttribute('aria-label') || input.getAttribute('aria-labelledby')) return false;
    if (input.id && document.querySelector(`label[for="${CSS.escape(input.id)}"]`)) return false;
    return !input.closest('label');
  }).map((input) => input.name || input.type),
  jsonLdTypes: [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => {
    try { const data = JSON.parse(script.textContent); return data['@type'] || (Array.isArray(data['@graph']) ? data['@graph'].map((item) => item['@type']) : 'unknown'); }
    catch { return 'invalid'; }
  })
}))()
"""
    )


def interactions(args: argparse.Namespace) -> None:
    out = Path(args.out)
    report: dict[str, Any] = {"url": args.url, "created": time.strftime("%Y-%m-%d %H:%M:%S"), "runs": {}}
    configs = [
        ("desktop-1440", 1440, 940, False),
        ("mobile-390", 390, 844, True),
    ]
    for label, width, height, mobile in configs:
        print(f"Running interaction QA at {label}…")
        with BrowserSession(args.url, width, height, mobile=mobile) as browser:
            run: dict[str, Any] = {"viewport": {"width": width, "height": height, "mobile": mobile}, "suites": {}}
            run["suites"]["keyboard"] = keyboard_audit(browser, out, label)
            run["suites"]["estimate"] = test_estimate_flow(browser, out, label)
            run["suites"]["faq_compare_chronique"] = test_faq_compare_chronique(browser, out, label)
            run["suites"]["contact"] = test_contact_flow(browser, out, label)
            run["suites"]["callback"] = test_callback_flow(browser, out, label)
            if mobile:
                run["suites"]["mobile_navigation"] = test_mobile_navigation(browser, out, label)
                run["suites"]["responsive_state_sync"] = test_responsive_state_sync(browser, out, label)
            run["links"] = browser.evaluate(link_inventory_js())
            run["semantics"] = semantic_audit(browser)
            run["performance"] = performance_audit(browser)
            run["console"] = browser.console_entries()
            report["runs"][label] = run

    # Reduced-motion is a distinct emulation mode, not just a viewport.
    print("Running reduced-motion QA…")
    with BrowserSession(args.url, 390, 844, mobile=True, reduced_motion=True) as browser:
        reduced = {
            "media": browser.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"),
            "chroniquePinned": browser.evaluate("document.querySelector('[data-chronique]')?.classList.contains('is-pinned')"),
            "hiddenRevealCount": browser.evaluate("[...document.querySelectorAll('[data-reveal]')].filter((el) => getComputedStyle(el).opacity === '0').length"),
            "state": browser.evaluate(interaction_state_js()),
        }
        browser.scroll_selector_into_view("#carte", wait=0.5)
        browser.click('[data-key="canape"] [data-qty-inc]', wait=0.25)
        reduced["immediateLineText"] = browser.evaluate("document.querySelector('.devis__line-text')?.textContent || ''")
        browser.click('[data-key="canape"] [data-qty-dec]', wait=0.05)
        reduced["lineImmediatelyRemoved"] = browser.evaluate("!document.querySelector('.devis__line[data-key=canape]')")
        browser.scroll_selector_into_view("#atelier", wait=0.25)
        browser.mouse_click_selector('[data-service="Nettoyage résidentiel"]', wait=0.15)
        reduced["serviceJump"] = browser.evaluate("(()=>({service:document.querySelector('[data-contact-service]')?.value || '',active:document.activeElement?.getAttribute('name') || '',contactTop:Math.abs(document.querySelector('#contact')?.getBoundingClientRect().top || 9999)}))()")
        reduced["assertions"] = [
            {"name": "reduced-motion media is active", "pass": reduced["media"] is True, "actual": reduced["media"]},
            {"name": "chronique pinning is disabled in reduced motion", "pass": reduced["chroniquePinned"] is False, "actual": reduced["chroniquePinned"]},
            {"name": "no reveal-hidden content remains in reduced motion", "pass": reduced["hiddenRevealCount"] == 0, "actual": reduced["hiddenRevealCount"]},
            {"name": "estimate line appears immediately in reduced motion", "pass": "Salon / canapé" in reduced["immediateLineText"], "actual": reduced["immediateLineText"]},
            {"name": "estimate line removal is immediate in reduced motion", "pass": reduced["lineImmediatelyRemoved"] is True, "actual": reduced["lineImmediatelyRemoved"]},
            {"name": "service prefill jump is immediate in reduced motion", "pass": reduced["serviceJump"]["service"] == "Nettoyage résidentiel" and reduced["serviceJump"]["active"] == "nom" and reduced["serviceJump"]["contactTop"] < 140, "actual": reduced["serviceJump"]},
        ]
        browser.screenshot(out / "reduced-motion-mobile.png")
        report["runs"]["reduced-motion-mobile-390"] = reduced

    save_json(out / "interaction-report.json", report)
    print(f"Interaction report written to {out / 'interaction-report.json'}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["scan", "interactions"])
    parser.add_argument("--url", default="http://127.0.0.1:4173/")
    parser.add_argument("--out", default="qa-artifacts")
    args = parser.parse_args()
    if args.command == "scan":
        scan(args)
    else:
        interactions(args)


if __name__ == "__main__":
    main()
