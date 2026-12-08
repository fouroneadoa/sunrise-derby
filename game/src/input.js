// SUNRISE DERBY — input: keyboard movement, mouse shooting, the F key for
// THE FINAL BALL, and click zones for the decision panel.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 0, y: 0, clicked: false, cx: 0, cy: 0 },
    pressed: new Set(), // keys pressed once since last consume
  };
  const keyName = (e) => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    const k = keyName(e);
    if (!input.keys.has(k)) input.pressed.add(k);
    input.keys.add(k);
  });
  window.addEventListener('keyup', (e) => input.keys.delete(keyName(e)));
  window.addEventListener('blur', () => { input.keys.clear(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.cx = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.cy = (e.clientY - r.top) * (canvas.height / r.height);
    input.mouse.clicked = true;
  });
  return input;
}

export function moveVector(input) {
  let x = 0, y = 0;
  const k = input.keys;
  if (k.has('a') || k.has('ArrowLeft')) x -= 1;
  if (k.has('d') || k.has('ArrowRight')) x += 1;
  if (k.has('w') || k.has('ArrowUp')) y -= 1;
  if (k.has('s') || k.has('ArrowDown')) y += 1;
  return { x, y };
}

export function consumePress(input, key) {
  if (input.pressed.has(key)) { input.pressed.delete(key); return true; }
  return false;
}

export function consumeClick(input) {
  if (input.mouse.clicked) { input.mouse.clicked = false; return { x: input.mouse.cx, y: input.mouse.cy }; }
  return null;
}
