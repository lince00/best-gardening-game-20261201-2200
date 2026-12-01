// Semua gambar digambar di canvas — tanpa aset luar.
import { CANVAS_W, CANVAS_H, TOP_H, SIDE_W, BOTTOM_H, GARDEN, COLS, ROWS, PLOT_GAP, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS, WATER_MAX, CROPS, TOOLS } from './config.js';
import { cropById, seasonOf, seasonIndex, stageOf } from './garden.js';

export function plotRect(i) {
  const col = i % COLS, row = Math.floor(i / COLS);
  const w = (GARDEN.w - (COLS - 1) * PLOT_GAP) / COLS;
  const h = (GARDEN.h - (ROWS - 1) * PLOT_GAP) / ROWS;
  return { x: GARDEN.x + col * (w + PLOT_GAP), y: GARDEN.y + row * (h + PLOT_GAP), w, h };
}

export function layout() {
  const side = { x: 0, y: TOP_H, w: SIDE_W, h: CANVAS_H - TOP_H - BOTTOM_H };
  const tools = TOOLS.map((t, i) => ({ id: t.id, x: 12, y: side.y + 34 + i * 46, w: SIDE_W - 24, h: 40 }));
  const shopY = side.y + 34 + TOOLS.length * 46 + 26;
  const shop = CROPS.map((c, i) => ({
    id: c.id, x: 12, y: shopY + 24 + i * 52, w: SIDE_W - 24, h: 46,
    buy: { x: SIDE_W - 62, y: shopY + 24 + i * 52 + 8, w: 50, h: 30 },
  }));
  const tankY = shopY + 24 + CROPS.length * 52 + 14;
  const well = { x: 12, y: tankY + 66, w: SIDE_W - 24, h: 34 };
  const nextDay = { x: 12, y: well.y + 44, w: SIDE_W - 24, h: 42 };
  const sell = { x: 12, y: nextDay.y + 52, w: SIDE_W - 24, h: 42 };
  return { side, tools, shop, shopY, tankY, well, nextDay, sell };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold', font = 'Trebuchet MS') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function leaf(ctx, x, y, len, ang, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color; ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- ikon musim (bentuk sederhana, tanpa emoji) ---
function seasonIcon(ctx, id, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = s * 0.14;
  if (id === 'spring') { leaf(ctx, 0, 0, s, -0.5, color); leaf(ctx, s * 0.2, s * 0.1, s * 0.8, 0.6, color); }
  else if (id === 'summer') {
    circle(ctx, 0, 0, s * 0.32, color);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45); ctx.lineTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62); ctx.stroke(); }
  } else if (id === 'autumn') { leaf(ctx, 0, 0, s, 0.9, color); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.25, s * 0.5); ctx.stroke(); }
  else { for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * -s * 0.5, Math.sin(a) * -s * 0.5); ctx.lineTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5); ctx.stroke(); } }
  ctx.restore();
}

// --- tanaman per tahap ---
function drawCrop(ctx, crop, stage, cx, baseY, s, t) {
  const sway = Math.sin(t / 600 + cx) * 2;
  ctx.save(); ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    circle(ctx, -14, -4, 3.5, '#e8dcc0'); circle(ctx, 0, -2, 3.5, '#e8dcc0'); circle(ctx, 14, -4, 3.5, '#e8dcc0');
    ctx.restore(); return;
  }
  if (crop.id === 'sunflower') {
    const h = [26, 52, 78, 92][stage - 1];
    ctx.strokeStyle = '#3c8a3c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -h / 2, 0, -h); ctx.stroke();
    leaf(ctx, -4, -h * 0.45, 20, -1.1, crop.leaf); leaf(ctx, 4, -h * 0.65, 20, 1.1, crop.leaf);
    const hr = stage >= 3 ? 20 : stage === 2 ? 11 : 7;
    circle(ctx, 0, -h - 6, hr, '#8a5a1d');
    circle(ctx, 0, -h - 6, hr * 0.78, crop.fruit);
    if (stage >= 3) { ctx.fillStyle = '#8a5a1d'; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; circle(ctx, Math.cos(a) * hr * 0.4, -h - 6 + Math.sin(a) * hr * 0.4, 2.2, '#8a5a1d'); } }
    ctx.restore(); return;
  }
  if (crop.id === 'pumpkin') {
    // sulur merambat
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, -8, -44, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26, -10, 44, -4); ctx.stroke();
    leaf(ctx, -26, -14, 22, -0.8, crop.leaf); leaf(ctx, 22, -16, 22, 0.8, crop.leaf); leaf(ctx, 0, -18, 24, 0, '#3a9e3a');
    if (stage >= 2) {
      const r = stage === 2 ? 10 : stage === 3 ? 16 : 23;
      ellipse(ctx, 0, -r * 0.7, r * 1.15, r, crop.fruit);
      ctx.strokeStyle = '#c25e10'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -r * 1.6); ctx.quadraticCurveTo(3, -r * 2, 6, -r * 1.7); ctx.stroke();
    }
    ctx.restore(); return;
  }
  if (crop.id === 'carrot') {
    const h = [16, 30, 40, 44][stage - 1];
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(dx * 0.5, 0); ctx.quadraticCurveTo(dx, -h * 0.6, dx * 1.2, -h); ctx.stroke(); }
    leaf(ctx, -10, -h * 0.6, 16, -0.9, crop.leaf); leaf(ctx, 10, -h * 0.6, 16, 0.9, crop.leaf);
    if (stage >= 3) { ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(4, stage === 4 ? 16 : 9); ctx.lineTo(-4, stage === 4 ? 16 : 9); ctx.closePath(); ctx.fill(); }
    ctx.restore(); return;
  }
  // stroberi / tomat: semak berbuah
  const bushR = [16, 26, 34, 40][stage - 1];
  ctx.strokeStyle = '#2c6b2c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -bushR * 0.7); ctx.stroke();
  for (const [dx, dy, a] of [[-14, -bushR * 0.55, -0.9], [14, -bushR * 0.55, 0.9], [0, -bushR * 0.8, 0.2], [-8, -bushR * 0.9, -0.4], [9, -bushR * 0.85, 0.5]]) {
    leaf(ctx, dx, dy, bushR * 0.75, a, crop.leaf);
  }
  circle(ctx, 0, -bushR * 0.55, bushR * 0.72, stage >= 3 ? '#2f8a3a' : '#35853f');
  if (stage >= 2 && crop.id === 'strawberry') { circle(ctx, -10, -bushR * 0.5, 2.5, '#fff'); circle(ctx, 10, -bushR * 0.7, 2.5, '#fff'); circle(ctx, 2, -bushR * 0.4, 2.5, '#fff'); }
  if (stage >= 3) {
    const fruits = crop.id === 'tomato'
      ? [[-16, -bushR * 0.45, 8], [12, -bushR * 0.6, 9], [0, -bushR * 0.85, 8], [16, -bushR * 0.3, 6]]
      : [[-14, -bushR * 0.4, 6], [12, -bushR * 0.55, 6], [2, -bushR * 0.8, 5], [15, -bushR * 0.3, 5]];
    for (const [fx, fy, fr] of fruits) {
      circle(ctx, fx, fy, stage === 4 ? fr : fr * 0.6, crop.fruit);
      if (stage === 4) { circle(ctx, fx - fr * 0.3, fy - fr * 0.3, fr * 0.25, 'rgba(255,255,255,0.55)'); }
    }
  }
  ctx.restore();
}

function drawPest(ctx, x, y, t) {
  const bob = Math.sin(t / 200) * 2;
  ctx.save(); ctx.translate(x, y + bob);
  ellipse(ctx, 0, 0, 11, 8, '#5a3a1a');
  circle(ctx, -9, -2, 4, '#7a4a22');
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 2;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 6, -5); ctx.lineTo(s * 10, -12); ctx.stroke(); }
  circle(ctx, -10.5, -3, 1.6, '#fff'); circle(ctx, -7.5, -3, 1.6, '#fff');
  ctx.restore();
}

function drawCan(ctx, x, y, tilt, pouring) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  // badan ember
  ctx.fillStyle = '#2e8b8b'; rr(ctx, -16, -14, 34, 28, 8); ctx.fill();
  ctx.fillStyle = '#267373'; rr(ctx, -16, -14, 34, 9, 8); ctx.fill();
  // gagang
  ctx.strokeStyle = '#1d5c5c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(2, -14, 12, Math.PI, Math.PI * 2); ctx.stroke();
  // moncong
  ctx.fillStyle = '#2e8b8b';
  ctx.beginPath(); ctx.moveTo(16, -8); ctx.lineTo(34, -2); ctx.lineTo(34, 4); ctx.lineTo(16, 2); ctx.closePath(); ctx.fill();
  circle(ctx, 35, 1, 4, '#267373');
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = '#4db2ff';
    for (let i = 0; i < 5; i++) {
      const dx = 40 + i * 3, dy = 12 + i * 9;
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 2.2, 5, 0.15, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function render(ctx, g, input, t) {
  const L = layout();
  // --- latar rumput ---
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#bfe3a1'); sky.addColorStop(1, '#8fc46a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const rng = g.rng;
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 40; i++) { const x = (i * 173) % CANVAS_W, y = TOP_H + ((i * 97) % (CANVAS_H - TOP_H - BOTTOM_H)); circle(ctx, x, y, 3, 'rgba(255,255,255,0.10)'); }

  // --- bedeng ---
  for (let i = 0; i < g.plots.length; i++) {
    const p = g.plots[i], r = plotRect(i);
    const hover = input.mouseX >= r.x && input.mouseX <= r.x + r.w && input.mouseY >= r.y && input.mouseY <= r.y + r.h;
    // bingkai kayu
    ctx.fillStyle = '#8a5a2b'; rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.fill();
    ctx.fillStyle = p.watered ? '#5d3a1a' : '#7a4a21'; rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    // garis tanah
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 4) * k); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * k); ctx.stroke(); }
    if (hover && g.screen === 'play') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.stroke(); }
    const cx = r.x + r.w / 2, baseY = r.y + r.h - 34;
    if (p.crop) {
      const c = cropById(p.crop);
      drawCrop(ctx, c, stageOf(p), cx, baseY, 1, t);
      // bilah tumbuh
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, r.x + 14, r.y + r.h - 16, r.w - 28, 7, 3); ctx.fill();
      ctx.fillStyle = stageOf(p) === 4 ? '#ffd23e' : '#7ee081'; rr(ctx, r.x + 14, r.y + r.h - 16, (r.w - 28) * p.progress, 7, 3); ctx.fill();
      // label tanaman
      text(ctx, c.name, r.x + 12, r.y + 18, 15, '#fff');
      if (p.watered) { circle(ctx, r.x + r.w - 22, r.y + 18, 9, '#3fa7ff'); text(ctx, '~', r.x + r.w - 22, r.y + 19, 13, '#fff', 'center'); }
      if (p.wilted) text(ctx, 'LAYU — siram!', r.x + r.w / 2, r.y + 34, 13, '#ffb84d', 'center');
      if (stageOf(p) === 4) {
        const pulse = 1 + Math.sin(t / 250) * 0.06;
        ctx.save(); ctx.translate(r.x + r.w - 30, r.y + 44); ctx.scale(pulse, pulse);
        ctx.fillStyle = '#ffd23e'; rr(ctx, -34, -13, 68, 26, 13); ctx.fill();
        text(ctx, 'PANEN!', 0, 1, 14, '#7a4a00', 'center'); ctx.restore();
      }
      if (p.pest) drawPest(ctx, r.x + r.w - 26, r.y + r.h - 44, t);
    } else {
      text(ctx, `Bedeng ${i + 1}`, r.x + r.w / 2, r.y + r.h / 2 - 8, 15, 'rgba(255,255,255,0.55)', 'center');
      text(ctx, 'kosong — tanam benih', r.x + r.w / 2, r.y + r.h / 2 + 12, 12, 'rgba(255,255,255,0.45)', 'center');
    }
  }

  // --- bilah atas ---
  ctx.fillStyle = 'rgba(20,60,20,0.88)'; ctx.fillRect(0, 0, CANVAS_W, TOP_H);
  text(ctx, 'KEBUN EMPAT MUSIM', 16, TOP_H / 2, 24, '#fff');
  text(ctx, `Hari ${Math.min(g.day, TOTAL_DAYS)}/${TOTAL_DAYS}`, 300, TOP_H / 2, 17, '#cfe8b8');
  // kalender musim
  const calX = 470, calW = 560, calY = 10, calH = TOP_H - 20;
  const cur = seasonOf(g.day);
  SEASONS.forEach((s, si) => {
    const x = calX + (calW / 4) * si, w = calW / 4 - 6;
    const active = cur.id === s.id;
    ctx.fillStyle = active ? s.color : 'rgba(255,255,255,0.14)'; rr(ctx, x, calY, w, calH, 8); ctx.fill();
    if (active) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; rr(ctx, x, calY, w, calH, 8); ctx.stroke(); }
    seasonIcon(ctx, s.id, x + 16, calY + 14, 9, active ? '#20301a' : '#dfe9d2');
    text(ctx, s.name, x + 30, calY + 14, 14, active ? '#20301a' : '#e8f0dd');
    // titik hari
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dx = x + 12 + d * ((w - 24) / (DAYS_PER_SEASON - 1));
      const done = si < seasonIndex(g.day) || (si === seasonIndex(g.day) && d < ((g.day - 1) % DAYS_PER_SEASON));
      const isToday = si === seasonIndex(g.day) && d === ((g.day - 1) % DAYS_PER_SEASON);
      circle(ctx, dx, calY + calH - 11, isToday ? 4.5 : 3, done ? (active ? '#20301a' : '#fff') : 'rgba(255,255,255,0.35)');
      if (isToday) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(dx, calY + calH - 11, 6, 0, Math.PI * 2); ctx.stroke(); }
    }
  });
  // koin
  circle(ctx, CANVAS_W - 218, TOP_H / 2, 15, '#ffd23e');
  text(ctx, 'K', CANVAS_W - 218, TOP_H / 2 + 1, 15, '#7a4a00', 'center');
  text(ctx, `${g.coins} koin`, CANVAS_W - 196, TOP_H / 2, 19, '#ffd23e');
  text(ctx, `target ${GOAL_COINS}`, CANVAS_W - 96, TOP_H / 2 + 1, 12, '#cfe8b8');

  // --- panel kiri ---
  ctx.fillStyle = 'rgba(20,50,20,0.82)'; ctx.fillRect(0, TOP_H, SIDE_W, CANVAS_H - TOP_H - BOTTOM_H);
  text(ctx, 'ALAT  (Q/W/E)', 12, L.side.y + 18, 13, '#cfe8b8');
  L.tools.forEach((b, i) => {
    const tool = TOOLS[i];
    const active = g.tool === tool.id;
    ctx.fillStyle = active ? '#ffd23e' : 'rgba(255,255,255,0.14)'; rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    text(ctx, `${tool.name}`, b.x + 12, b.y + b.h / 2 - 8, 15, active ? '#5c3a00' : '#fff');
    text(ctx, tool.hint, b.x + 12, b.y + b.h / 2 + 9, 11, active ? '#7a5a1a' : '#bcd6a8');
    text(ctx, tool.key, b.x + b.w - 12, b.y + b.h / 2, 13, active ? '#5c3a00' : '#cfe8b8', 'right');
  });
  text(ctx, 'TOKO BENIH — klik + untuk beli', 12, L.shopY + 12, 13, '#cfe8b8');
  L.shop.forEach((row, i) => {
    const c = CROPS[i];
    const sel = g.selectedCrop === c.id;
    ctx.fillStyle = sel ? 'rgba(255,210,62,0.25)' : 'rgba(255,255,255,0.08)'; rr(ctx, row.x, row.y, row.w, row.h, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2; rr(ctx, row.x, row.y, row.w, row.h, 8); ctx.stroke(); }
    circle(ctx, row.x + 16, row.y + 14, 7, c.fruit);
    text(ctx, `${c.name}`, row.x + 30, row.y + 14, 14, '#fff');
    text(ctx, `${c.seedPrice} koin · punya ${g.seeds[c.id] || 0}`, row.x + 30, row.y + 33, 11, '#bcd6a8');
    ctx.fillStyle = '#ffd23e'; rr(ctx, row.buy.x, row.buy.y, row.buy.w, row.buy.h, 7); ctx.fill();
    text(ctx, '+ Beli', row.buy.x + row.buy.w / 2, row.buy.y + row.buy.h / 2 + 1, 13, '#5c3a00', 'center');
  });
  // tangki air + sumur
  text(ctx, 'TANGKI AIR', 12, L.tankY + 12, 13, '#cfe8b8');
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; rr(ctx, 12, L.tankY + 22, SIDE_W - 24, 14, 7); ctx.fill();
  ctx.fillStyle = '#3fa7ff'; rr(ctx, 12, L.tankY + 22, (SIDE_W - 24) * (g.water / WATER_MAX), 14, 7); ctx.fill();
  text(ctx, `${Math.round(g.water)}/100`, SIDE_W - 12, L.tankY + 29, 12, '#fff', 'right');
  ctx.fillStyle = '#7fb6d9'; rr(ctx, L.well.x, L.well.y, L.well.w, L.well.h, 8); ctx.fill();
  text(ctx, 'Isi air di sumur (gratis)', L.well.x + L.well.w / 2, L.well.y + L.well.h / 2 + 1, 13, '#12303f', 'center');
  // tombol hari & jual
  ctx.fillStyle = '#ffd23e'; rr(ctx, L.nextDay.x, L.nextDay.y, L.nextDay.w, L.nextDay.h, 9); ctx.fill();
  text(ctx, 'Hari Berikutnya  (N)', L.nextDay.x + L.nextDay.w / 2, L.nextDay.y + L.nextDay.h / 2 + 1, 15, '#5c3a00', 'center');
  const hasProduce = CROPS.some((c) => (g.produce[c.id] || 0) > 0);
  ctx.fillStyle = hasProduce ? '#7ee081' : 'rgba(255,255,255,0.18)'; rr(ctx, L.sell.x, L.sell.y, L.sell.w, L.sell.h, 9); ctx.fill();
  text(ctx, 'Jual Semua Panen', L.sell.x + L.sell.w / 2, L.sell.y + L.sell.h / 2 + 1, 15, hasProduce ? '#123f1a' : '#cfe8b8', 'center');

  // --- bilah bawah: inventaris panen + pesan ---
  ctx.fillStyle = 'rgba(20,60,20,0.88)'; ctx.fillRect(0, CANVAS_H - BOTTOM_H, CANVAS_W, BOTTOM_H);
  text(ctx, 'PANEN:', 16, CANVAS_H - BOTTOM_H + 24, 13, '#cfe8b8');
  let px = 90;
  for (const c of CROPS) {
    circle(ctx, px, CANVAS_H - BOTTOM_H + 24, 9, c.fruit);
    text(ctx, `${c.name} ×${g.produce[c.id] || 0}  (${c.sellPrice})`, px + 14, CANVAS_H - BOTTOM_H + 24, 14, '#fff');
    px += 14 + ctx.measureText(`${c.name} ×${g.produce[c.id] || 0}  (${c.sellPrice})`).width + 26;
  }
  text(ctx, `Panen: ${g.harvests}  ·  Ditanam: ${g.planted}  ·  Total jual: ${g.totalEarned} koin`, 16, CANVAS_H - BOTTOM_H + 56, 13, '#bcd6a8');
  const msg = g.rainedToday && g.screen === 'play' ? 'Hujan hari ini — semua bedeng tersiram!' : g.message;
  text(ctx, msg, CANVAS_W - 16, CANVAS_H - BOTTOM_H + 56, 13, '#ffe9a8', 'right');
  text(ctx, 'Klik bedeng: Sekop=tanam · Ember=siram · Keranjang=panen  |  1–5 pilih benih · N hari berikut · P jeda · M suara · R ulang', CANVAS_W / 2, CANVAS_H - 14, 12, '#9dc48a', 'center');

  // tetesan air animasi
  for (const d of g.waterAnim) {
    ctx.fillStyle = `rgba(77,178,255,${Math.max(0, 1 - d.t / 0.6)})`;
    ctx.beginPath(); ctx.ellipse(d.x, d.y, 2.5, 6, 0.1, 0, Math.PI * 2); ctx.fill();
  }

  // ember di tangan (kursor)
  if (g.screen === 'play' && g.tool === 'can' && input.mouseX > GARDEN.x && input.mouseY > TOP_H && input.mouseY < CANVAS_H - BOTTOM_H) {
    drawCan(ctx, input.mouseX, input.mouseY - 8, input.mouseDown ? -0.5 : -0.12, input.mouseDown);
  }

  if (g.screen === 'title') drawTitle(ctx, g);
  if (g.screen === 'over') drawOver(ctx, g);
}

function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(10,30,10,0.55)'; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = 'rgba(20,60,20,0.95)'; rr(ctx, 290, 130, 700, 470, 20); ctx.fill();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3; rr(ctx, 290, 130, 700, 470, 20); ctx.stroke();
  text(ctx, 'KEBUN', 640, 210, 64, '#ffd23e', 'center');
  text(ctx, 'EMPAT MUSIM', 640, 272, 40, '#fff', 'center');
  text(ctx, 'Tanam · Siram · Panen — lewati empat musim dalam 40 hari', 640, 322, 17, '#cfe8b8', 'center');
  const lines = [
    '1. Pilih benih di toko (klik + untuk beli, 1–5 untuk memilih).',
    '2. Sekop (Q): klik bedeng kosong untuk menanam.',
    '3. Ember (W): klik tanaman untuk menyiram — tanaman hanya tumbuh kalau disiram.',
    '4. Keranjang (E): panen saat berbuah, lalu Jual Semua Panen.',
    '5. Tiap musim tanaman tumbuh beda: Stroberi suka Semi, Tomat & Matahari suka Panas,',
    '    Labu raja Gugur, Wortel tahan Dingin. Hujan menyiram gratis, hama harus diusir!',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 366 + i * 24, 15, '#e8f0dd', 'center', 'normal'));
  const blink = Math.sin(Date.now() / 300) > 0;
  if (blink) text(ctx, 'Klik atau tekan Enter untuk mulai', 640, 552, 20, '#ffd23e', 'center');
  text(ctx, `Target: ${GOAL_COINS} koin dalam ${TOTAL_DAYS} hari`, 640, 584, 14, '#9dc48a', 'center');
}

function drawOver(ctx, g) {
  ctx.fillStyle = 'rgba(10,30,10,0.6)'; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = 'rgba(20,60,20,0.95)'; rr(ctx, 340, 180, 600, 380, 20); ctx.fill();
  ctx.strokeStyle = g.won ? '#ffd23e' : '#fff'; ctx.lineWidth = 3; rr(ctx, 340, 180, 600, 380, 20); ctx.stroke();
  text(ctx, g.won ? 'PANEN RAYA!' : 'MUSIM BERAKHIR', 640, 250, 44, g.won ? '#ffd23e' : '#fff', 'center');
  text(ctx, g.overReason, 640, 306, 17, '#e8f0dd', 'center');
  text(ctx, `Koin akhir: ${g.coins}`, 640, 366, 22, '#ffd23e', 'center');
  text(ctx, `Total penjualan: ${g.totalEarned} koin  ·  Panen: ${g.harvests}  ·  Ditanam: ${g.planted}`, 640, 404, 16, '#cfe8b8', 'center');
  const stars = g.won ? (g.coins >= 800 ? 3 : g.coins >= 650 ? 2 : 1) : 0;
  text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 452, 34, '#ffd23e', 'center');
  text(ctx, 'Tekan R untuk main lagi', 640, 512, 18, '#fff', 'center');
}
