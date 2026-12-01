// Kebun Empat Musim — loop utama, hit-test klik, keyboard.
import { CANVAS_W, CANVAS_H, TOP_H, BOTTOM_H, GARDEN, CROPS, TOOLS } from './config.js';
import { createGame, plant, water, harvest, buySeed, sellAll, refillWater, removePest, nextDay, setMessage, stageOf } from './garden.js';
import { render, plotRect, layout } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W; canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const g = createGame(seed);
const shot = params.get('shot');
if (shot) {
  applyShot(g, shot);
  // shot 'water': letakkan ember di tangan di atas bedeng wortel supaya terlihat menyiram
  if (shot === 'water') { input.mouseX = 884; input.mouseY = 160; input.mouseDown = true; }
}
window.__game = g; // untuk play-test otomatis

const L = layout();
let last = performance.now();

function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function handleClick(c) {
  if (g.screen === 'title') { g.screen = 'play'; setMessage(g, 'Pilih benih, tanam di bedeng kosong, lalu siram!'); return; }
  if (g.screen === 'over') return;
  const { x, y } = c;
  // alat
  for (const b of L.tools) if (inRect(x, y, b)) { g.tool = b.id; return; }
  // toko benih
  for (const row of L.shop) {
    if (inRect(x, y, row.buy)) { buySeed(g, row.id, audio); return; }
    if (inRect(x, y, row)) { g.selectedCrop = row.id; g.tool = 'trowel'; setMessage(g, `${CROPS.find((cc) => cc.id === row.id).name} dipilih — klik bedeng kosong untuk menanam.`); return; }
  }
  if (inRect(x, y, L.well)) { refillWater(g, audio); return; }
  if (inRect(x, y, L.nextDay)) { nextDay(g, audio); return; }
  if (inRect(x, y, L.sell)) { sellAll(g, audio); return; }
  // bedeng
  for (let i = 0; i < g.plots.length; i++) {
    const r = plotRect(i);
    if (!inRect(x, y, r)) continue;
    const p = g.plots[i];
    if (p.pest) { removePest(g, i, audio); return; }
    if (p.crop && stageOf(p) === 4) { harvest(g, i, audio); return; }
    if (g.tool === 'trowel') plant(g, i, audio);
    else if (g.tool === 'can') {
      const before = g.water;
      if (water(g, i, audio)) {
        for (let k = 0; k < 6; k++) g.waterAnim.push({ x: r.x + r.w / 2 - 20 + k * 8, y: r.y + 30, t: 0 });
      }
    } else if (g.tool === 'basket') harvest(g, i, audio);
    return;
  }
}

function handleKeys() {
  if (input.wasPressed('enter')) { if (g.screen === 'title') g.screen = 'play'; return; }
  if (input.wasPressed('r')) {
    const ng = createGame(seed);
    Object.assign(g, ng);
    if (shot) applyShot(g, shot);
    return;
  }
  if (g.screen !== 'play') return;
  if (input.wasPressed('q')) g.tool = 'trowel';
  if (input.wasPressed('w')) g.tool = 'can';
  if (input.wasPressed('e')) g.tool = 'basket';
  if (input.wasPressed('n')) nextDay(g, audio);
  if (input.wasPressed('m')) { const m = audio.toggleMute(); setMessage(g, m ? 'Suara dimatikan.' : 'Suara dinyalakan.'); }
  if (input.wasPressed('p')) { g.paused = !g.paused; setMessage(g, g.paused ? 'Jeda.' : 'Lanjut!'); }
  if (input.wasPressed('b')) buySeed(g, g.selectedCrop, audio);
  CROPS.forEach((c, i) => { if (input.wasPressed(String(i + 1))) { g.selectedCrop = c.id; g.tool = 'trowel'; } });
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  handleKeys();
  const click = input.consumeClick();
  if (click && !g.paused) handleClick(click);
  // tahan mouse dengan ember = siram terus
  if (input.mouseDown && g.tool === 'can' && g.screen === 'play' && !g.paused) {
    for (let i = 0; i < g.plots.length; i++) {
      const r = plotRect(i);
      if (inRect(input.mouseX, input.mouseY, r)) {
        if (water(g, i, audio)) {
          for (let k = 0; k < 3; k++) g.waterAnim.push({ x: input.mouseX + 20 + k * 6, y: input.mouseY + 8, t: 0 });
        }
        break;
      }
    }
  }
  if (g.messageT > 0) g.messageT -= dt;
  for (const d of g.waterAnim) { d.t += dt; d.y += 260 * dt; }
  g.waterAnim = g.waterAnim.filter((d) => d.t < 0.6);
  if (!g.paused) render(ctx, g, input, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
