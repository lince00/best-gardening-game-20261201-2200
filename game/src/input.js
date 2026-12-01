// Input: posisi mouse + tombol keyboard. Tanpa dependensi.
export function createInput(canvas) {
  const input = {
    mouseX: -100, mouseY: -100, mouseDown: false,
    clicked: null, // {x, y} sekali per klik, dibersihkan tiap frame oleh main
    keys: {},
    pressed: {}, // tap sekali — kebal terhadap keydown+keyup di antara dua frame
  };
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    const sx = canvas.width / r.width, sy = canvas.height / r.height;
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
  };
  canvas.addEventListener('mousemove', (e) => { const p = pos(e); input.mouseX = p.x; input.mouseY = p.y; });
  canvas.addEventListener('mousedown', (e) => { const p = pos(e); input.mouseX = p.x; input.mouseY = p.y; input.mouseDown = true; });
  canvas.addEventListener('mouseup', (e) => { const p = pos(e); input.mouseDown = false; input.clicked = { x: p.x, y: p.y }; });
  canvas.addEventListener('mouseleave', () => { input.mouseX = -100; input.mouseY = -100; input.mouseDown = false; });
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    const k = e.key.toLowerCase();
    input.keys[k] = true;
    if (!e.repeat) input.pressed[k] = true;
  });
  window.addEventListener('keyup', (e) => { input.keys[e.key.toLowerCase()] = false; });
  input.consumeClick = () => { const c = input.clicked; input.clicked = null; return c; };
  input.wasPressed = (key) => {
    const k = key.toLowerCase();
    if (input.pressed[k]) { input.pressed[k] = false; input.keys[k] = false; return true; }
    if (input.keys[k]) { input.keys[k] = false; return true; }
    return false;
  };
  return input;
}
