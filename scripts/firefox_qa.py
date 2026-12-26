#!/usr/bin/env python3
"""Dependency-free Firefox cross-browser QA for the Bee Clean static site.

Local QA tooling only. Drives the system Firefox through geckodriver using the
W3C WebDriver HTTP protocol directly (no selenium dependency). Verifies layout
integrity, hero video playback, the estimate module, form validation and the
mobile navigation at desktop and mobile widths, and captures screenshots.
"""

from __future__ import annotations

import argparse
import base64
import json
import subprocess
import sys
import time
import urllib.request
import urllib.error
from pathlib import Path
from typing import Any

GECKO = "geckodriver"
DEFAULT_URL = "http://127.0.0.1:4173/"


class Driver:
    def __init__(self, port: int):
        self.base = f"http://127.0.0.1:{port}"
        self.session = None

    def req(self, method: str, path: str, payload: dict | None = None) -> Any:
        data = json.dumps(payload or {}).encode()
        request = urllib.request.Request(
            self.base + path, data=data if method != "GET" else None, method=method,
            headers={"Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                body = json.loads(response.read().decode())
        except urllib.error.HTTPError as exc:  # WebDriver errors are JSON payloads
            body = json.loads(exc.read().decode() or "{}")
            raise RuntimeError(f"{method} {path} failed: {body}") from exc
        return body.get("value")

    def start(self) -> None:
        caps = {
            "capabilities": {
                "alwaysMatch": {
                    "moz:firefoxOptions": {
                        "args": ["-headless"],
                        "prefs": {
                            "media.autoplay.default": 0,
                            "media.autoplay.blocking_policy": 0,
                        },
                    }
                }
            }
        }
        value = self.req("POST", "/session", caps)
        self.session = value["sessionId"]

    def stop(self) -> None:
        if self.session:
            try:
                self.req("DELETE", f"/session/{self.session}")
            except Exception:
                pass
            self.session = None

    def rect(self, width: int, height: int) -> None:
        self.req("POST", f"/session/{self.session}/window/rect", {"width": width, "height": height, "x": 0, "y": 0})

    def goto(self, url: str) -> None:
        self.req("POST", f"/session/{self.session}/url", {"url": url})

    def js(self, script: str, args: list | None = None) -> Any:
        return self.req("POST", f"/session/{self.session}/execute/sync", {"script": script, "args": args or []})

    def shot(self, path: Path) -> None:
        data = self.req("GET", f"/session/{self.session}/screenshot")
        path.write_bytes(base64.b64decode(data))


DIAGNOSTICS_JS = """
const sections = [...document.querySelectorAll('main section[id]')].map(s => ({
  id: s.id, height: Math.round(s.getBoundingClientRect().height), width: Math.round(s.getBoundingClientRect().width)
}));
const video = document.querySelector('[data-hero-video]');
return {
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  sections,
  video: video ? {
    present: true, readyState: video.readyState, paused: video.paused,
    time: video.currentTime, width: video.videoWidth, height: video.videoHeight,
    srcs: [...video.querySelectorAll('source')].map(s => s.src)
  } : { present: false },
  errors: window.__qaErrors || []
};
"""

ERROR_HOOK_JS = """
window.__qaErrors = window.__qaErrors || [];
if (!window.__qaHooked) {
  window.__qaHooked = true;
  window.addEventListener('error', e => window.__qaErrors.push(String(e.message || e.error)));
  window.addEventListener('unhandledrejection', e => window.__qaErrors.push('rejection: ' + String(e.reason)));
}
return true;
"""

ESTIMATE_JS = """
const plus = document.querySelector('[data-item][data-key="canape"] [data-qty-inc]');
if (!plus) return { ok: false, reason: 'stepper not found' };
plus.click(); plus.click(); plus.click();
const total = document.querySelector('[data-devis-total]');
const lines = document.querySelector('[data-devis-lines]');
const wa = document.querySelector('[data-devis-whatsapp]');
return {
  ok: true,
  total: total ? total.textContent.trim() : null,
  lines: lines ? lines.textContent.trim().replace(/\\s+/g, ' ') : null,
  wa: wa ? (wa.href || wa.getAttribute('href') || '') : null
};
"""

VALIDATION_JS = """
const form = document.querySelector('form.quote-form');
if (!form) return { ok: false, reason: 'form not found' };
const submit = form.querySelector('[type="submit"]');
submit.click();
const invalid = [...form.querySelectorAll('[aria-invalid="true"]')].map(el => el.id || el.name);
const first = document.activeElement ? (document.activeElement.id || document.activeElement.name || '') : '';
return { ok: true, invalidCount: invalid.length, invalid: invalid.slice(0, 8), focused: first };
"""

NAV_JS = """
const toggle = document.querySelector('[data-nav-toggle]');
if (!toggle) return { ok: false, reason: 'toggle not found' };
toggle.click();
const panel = document.querySelector('[data-nav-panel]') || document.getElementById('mobile-nav');
return {
  ok: true,
  expanded: toggle.getAttribute('aria-expanded'),
  visible: panel ? !panel.hidden : null
};
"""


def wait_ready(driver: Driver, timeout: float = 12.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        if driver.js("return document.readyState") == "complete":
            return
        time.sleep(0.2)
    raise RuntimeError("page did not reach readyState complete")


def run_width(driver: Driver, url: str, width: int, height: int, out: Path, label: str, report: dict) -> None:
    driver.rect(width, height)
    driver.goto(url)
    wait_ready(driver)
    driver.js(ERROR_HOOK_JS)
    time.sleep(2.2)  # allow deferred video sources and autoplay to settle
    diag = driver.js(DIAGNOSTICS_JS)
    estimate = driver.js(ESTIMATE_JS)
    validation = driver.js(VALIDATION_JS)
    nav = driver.js(NAV_JS) if width < 900 else {"ok": None}
    diag = driver.js(DIAGNOSTICS_JS)  # refresh after interactions, includes collected errors
    driver.shot(out / f"firefox-{label}-top.png")
    report[label] = {
        "viewport": {"width": width, "height": height},
        "diagnostics": diag, "estimate": estimate, "validation": validation, "mobileNav": nav,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default=DEFAULT_URL)
    parser.add_argument("--out", default="qa-artifacts-redesign-firefox")
    parser.add_argument("--port", type=int, default=4455)
    args = parser.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    gecko = subprocess.Popen(
        [GECKO, "-p", str(args.port)],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        # wait for the driver socket
        deadline = time.time() + 10
        while time.time() < deadline:
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{args.port}/status", timeout=1)
                break
            except Exception:
                time.sleep(0.25)
        driver = Driver(args.port)
        driver.start()
        report: dict[str, Any] = {"url": args.url, "runs": {}}
        try:
            run_width(driver, args.url, 1440, 940, out, "desktop-1440", report["runs"])
            run_width(driver, args.url, 390, 844, out, "mobile-390", report["runs"])
        finally:
            driver.stop()
        (out / "firefox-report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False))
        print(f"Firefox report written to {out}/firefox-report.json")
    finally:
        gecko.terminate()
        try:
            gecko.wait(timeout=5)
        except Exception:
            gecko.kill()
    return 0


if __name__ == "__main__":
    sys.exit(main())
