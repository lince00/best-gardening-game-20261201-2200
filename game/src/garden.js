// State kebun + aturan main: tanam, siram, tumbuh, hama, hujan, panen, jual.
import { CROPS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS, WATER_MAX, WATER_PER_PLOT, RAIN_CHANCE, PEST_CHANCE, START, COLS, ROWS } from './config.js';
import { mulberry32 } from './random.js';

export function cropById(id) { return CROPS.find((c) => c.id === id); }
export function seasonOf(day) { return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))]; }
export function seasonIndex(day) { return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON)); }

export function emptyPlot() {
  return { crop: null, progress: 0, watered: false, dryDays: 0, pest: false, wilted: false };
}

export function createGame(seed = 1) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) plots.push(emptyPlot());
  return {
    seed, rng,
    screen: 'title', // title | play | over
    day: 1,
    coins: START.coins,
    totalEarned: 0,
    seeds: { ...START.seeds },
    produce: { strawberry: 0, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    water: WATER_MAX,
    plots,
    tool: 'trowel',
    selectedCrop: 'tomato',
    message: 'Selamat datang di kebun! Pilih benih, tanam, siram tiap hari.',
    messageT: 0,
    harvests: 0,
    planted: 0,
    rainedToday: false,
    pestToday: false,
    won: false,
    overReason: '',
    waterAnim: [], // {x,y,t} tetesan air animasi
    startedAt: Date.now(),
  };
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.progress >= 1) return 4; // siap panen
  return Math.min(3, Math.floor(plot.progress * 4));
}

export function setMessage(g, msg) { g.message = msg; g.messageT = 6; }

export function plant(g, i, audio) {
  const p = g.plots[i];
  if (p.crop) { setMessage(g, 'Bedeng ini sudah ditanami.'); audio?.error(); return false; }
  if ((g.seeds[g.selectedCrop] || 0) <= 0) { setMessage(g, `Benih ${cropById(g.selectedCrop).name} habis — beli dulu di toko.`); audio?.error(); return false; }
  g.seeds[g.selectedCrop]--;
  g.plots[i] = { crop: g.selectedCrop, progress: 0, watered: false, dryDays: 0, pest: false, wilted: false };
  g.planted++;
  setMessage(g, `${cropById(g.selectedCrop).name} ditanam. Siram supaya tumbuh!`);
  audio?.plant();
  return true;
}

export function water(g, i, audio) {
  const p = g.plots[i];
  if (!p.crop) { setMessage(g, 'Tidak ada tanaman di sini. Tanam dulu.'); audio?.error(); return false; }
  if (p.watered) { setMessage(g, 'Bedeng ini sudah basah hari ini.'); return false; }
  if (g.water < WATER_PER_PLOT) { setMessage(g, 'Tangki air habis — isi di sumur (klik sumur).'); audio?.error(); return false; }
  g.water -= WATER_PER_PLOT;
  p.watered = true; p.dryDays = 0; p.wilted = false;
  audio?.water();
  return true;
}

export function harvest(g, i, audio) {
  const p = g.plots[i];
  if (!p.crop) return false;
  if (stageOf(p) < 4) { setMessage(g, `${cropById(p.crop).name} belum siap panen — tunggu sampai berbuah.`); audio?.error(); return false; }
  g.produce[p.crop]++;
  g.harvests++;
  const name = cropById(p.crop).name;
  g.plots[i] = emptyPlot();
  setMessage(g, `${name} dipanen! Jual di pasar untuk koin.`);
  audio?.harvest();
  return true;
}

export function buySeed(g, id, audio) {
  const c = cropById(id);
  if (g.coins < c.seedPrice) { setMessage(g, `Koin kurang untuk benih ${c.name} (${c.seedPrice} koin).`); audio?.error(); return false; }
  g.coins -= c.seedPrice;
  g.seeds[id] = (g.seeds[id] || 0) + 1;
  setMessage(g, `Beli 1 benih ${c.name} (${c.seedPrice} koin).`);
  audio?.buy();
  return true;
}

export function sellAll(g, audio) {
  let total = 0, n = 0;
  for (const c of CROPS) {
    const q = g.produce[c.id] || 0;
    if (q > 0) { total += q * c.sellPrice; n += q; g.produce[c.id] = 0; }
  }
  if (n === 0) { setMessage(g, 'Tidak ada hasil panen untuk dijual.'); audio?.error(); return false; }
  g.coins += total;
  g.totalEarned += total;
  setMessage(g, `Terjual ${n} hasil panen — +${total} koin!`);
  audio?.coin();
  if (g.coins >= GOAL_COINS && !g.won) {
    g.won = true;
    g.screen = 'over';
    g.overReason = `Target ${GOAL_COINS} koin tercapai di hari ${g.day}! Kebunmu makmur.`;
    audio?.win();
  }
  return true;
}

export function refillWater(g, audio) {
  if (g.water >= WATER_MAX) { setMessage(g, 'Tangki air sudah penuh.'); return false; }
  g.water = WATER_MAX;
  setMessage(g, 'Tangki air diisi penuh dari sumur.');
  audio?.water();
  return true;
}

export function removePest(g, i, audio) {
  const p = g.plots[i];
  if (!p.pest) return false;
  p.pest = false;
  setMessage(g, 'Hama diusir! Tanaman aman.');
  audio?.pest();
  return true;
}

export function nextDay(g, audio) {
  if (g.screen !== 'play') return false;
  const season = seasonOf(g.day);
  const rng = g.rng;
  g.rainedToday = rng() < RAIN_CHANCE;
  if (g.rainedToday) {
    for (const p of g.plots) if (p.crop) { p.watered = true; p.dryDays = 0; }
    g.water = Math.min(WATER_MAX, g.water + 25);
  }
  for (const p of g.plots) {
    if (!p.crop) continue;
    const c = cropById(p.crop);
    if (p.pest) p.progress = Math.max(0, p.progress - 0.3);
    if (p.watered) {
      const f = c.seasons[season.id] ?? 1;
      p.progress = Math.min(1, p.progress + (1 / c.growDays) * f);
      p.watered = false;
      p.dryDays = 0;
    } else {
      p.dryDays++;
      if (p.dryDays >= 2) p.wilted = true;
      if (p.dryDays >= 4) { // tanaman mati kekeringan
        g.plots[g.plots.indexOf(p)] = emptyPlot();
        setMessage(g, `Satu ${c.name} mati kekeringan. Siram tiap hari!`);
      }
    }
  }
  // Hama baru
  g.pestToday = false;
  if (rng() < PEST_CHANCE) {
    const planted = g.plots.map((p, i) => (p.crop && !p.pest ? i : -1)).filter((i) => i >= 0);
    if (planted.length) {
      const i = planted[Math.floor(rng() * planted.length)];
      g.plots[i].pest = true;
      g.pestToday = true;
      setMessage(g, `Hama muncul di bedeng ${i + 1}! Klik hama untuk mengusirnya.`);
    }
  }
  g.day++;
  if (g.rainedToday) { setMessage(g, 'Hujan turun! Semua bedeng tersiram, tangki +25.'); audio?.rain(); }
  else audio?.day();
  if (g.day > TOTAL_DAYS) {
    g.screen = 'over';
    g.overReason = g.coins >= GOAL_COINS
      ? `Target ${GOAL_COINS} koin tercapai!`
      : `40 hari berlalu — koin ${g.coins}/${GOAL_COINS}. Coba lagi musim depan!`;
    if (g.coins >= GOAL_COINS) { g.won = true; audio?.win(); }
  }
  return true;
}
