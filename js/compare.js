// Bee Clean — comparateurs Avant / Après : glisser + clavier

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function setupCompare(figure) {
  const frame = figure.querySelector('.compare__frame');
  const handle = figure.querySelector('[data-compare-handle]');
  if (!frame || !handle) return;

  let position = 50;
  let dragging = false;

  const render = () => {
    frame.style.setProperty('--pos', `${position}%`);
    frame.style.setProperty('--handle-shift', `${23 - position * 0.46}px`);
    handle.setAttribute('aria-valuenow', String(Math.round(position)));
  };

  const fromPointer = (clientX) => {
    const rect = frame.getBoundingClientRect();
    position = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    render();
  };

  frame.addEventListener('pointerdown', (event) => {
    dragging = true;
    frame.setPointerCapture?.(event.pointerId);
    fromPointer(event.clientX);
    event.preventDefault();
  });

  frame.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    fromPointer(event.clientX);
  });

  const stop = () => {
    dragging = false;
  };
  frame.addEventListener('pointerup', stop);
  frame.addEventListener('pointercancel', stop);

  handle.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 10 : 2;
    let next = null;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = position - step;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = position + step;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 100;
    if (next === null) return;
    event.preventDefault();
    position = clamp(next, 0, 100);
    render();
  });

  render();
}

export function init() {
  document.querySelectorAll('[data-compare]').forEach(setupCompare);
}
