// Staging deterministik untuk screenshot: ?shot=start|water|harvest|season&seed=N
import { CROPS } from './config.js';
import { emptyPlot } from './garden.js';

function setPlot(g, i, crop, progress, opts = {}) {
  g.plots[i] = { crop, progress, watered: !!opts.watered, dryDays: 0, pest: !!opts.pest, wilted: !!opts.wilted };
}

export function applyShot(g, name) {
  g.screen = 'play';
  g.plots = g.plots.map(() => emptyPlot());
  if (name === 'start') {
    g.screen = 'title';
    g.day = 7; g.coins = 128; g.water = 76;
    g.seeds = { strawberry: 2, carrot: 3, tomato: 2, sunflower: 1, pumpkin: 0 };
    g.produce = { strawberry: 2, carrot: 1, tomato: 0, sunflower: 0, pumpkin: 0 };
    setPlot(g, 0, 'tomato', 0.15); setPlot(g, 1, 'tomato', 0.55, { watered: true });
    setPlot(g, 2, 'carrot', 0.8, { watered: true }); setPlot(g, 3, 'strawberry', 1, {});
    setPlot(g, 4, 'sunflower', 0.35); setPlot(g, 5, 'sunflower', 0.95, { watered: true });
    setPlot(g, 6, 'pumpkin', 0.5, { watered: true }); setPlot(g, 7, 'pumpkin', 0.1);
    setPlot(g, 8, 'carrot', 0.3); setPlot(g, 9, 'strawberry', 0.6, { watered: true });
    setPlot(g, 10, 'tomato', 1, {}); setPlot(g, 11, 'carrot', 0.05);
    g.tool = 'can'; g.selectedCrop = 'tomato';
    g.message = 'Musim Semi, hari ke-7 — siram bedeng yang kering!';
  } else if (name === 'water') {
    g.day = 12; g.coins = 96; g.water = 64;
    g.seeds = { strawberry: 1, carrot: 2, tomato: 3, sunflower: 2, pumpkin: 1 };
    g.produce = { strawberry: 0, carrot: 0, tomato: 1, sunflower: 0, pumpkin: 0 };
    setPlot(g, 0, 'tomato', 0.4, { watered: true }); setPlot(g, 1, 'tomato', 0.6);
    setPlot(g, 2, 'carrot', 0.9, { watered: true }); setPlot(g, 3, 'strawberry', 0.2);
    setPlot(g, 4, 'sunflower', 0.75, { watered: true }); setPlot(g, 5, 'sunflower', 0.3);
    setPlot(g, 6, 'pumpkin', 0.45); setPlot(g, 7, 'pumpkin', 0.15, { watered: true });
    setPlot(g, 8, 'carrot', 0.55); setPlot(g, 9, 'strawberry', 0.85, { watered: true });
    setPlot(g, 10, 'tomato', 0.1); setPlot(g, 11, 'carrot', 0.4, { watered: true });
    g.tool = 'can'; g.selectedCrop = 'carrot';
    g.message = 'Menyiram wortel — tanaman tumbuh hanya kalau disiram tiap hari.';
  } else if (name === 'harvest') {
    g.day = 19; g.coins = 214; g.water = 88;
    g.seeds = { strawberry: 4, carrot: 2, tomato: 1, sunflower: 0, pumpkin: 2 };
    g.produce = { strawberry: 5, carrot: 3, tomato: 4, sunflower: 2, pumpkin: 1 };
    setPlot(g, 0, 'tomato', 1, {}); setPlot(g, 1, 'tomato', 1, {});
    setPlot(g, 2, 'carrot', 1, {}); setPlot(g, 3, 'strawberry', 1, {});
    setPlot(g, 4, 'sunflower', 1, {}); setPlot(g, 5, 'sunflower', 0.5, { watered: true });
    setPlot(g, 6, 'pumpkin', 1, {}); setPlot(g, 7, 'pumpkin', 0.6, { watered: true });
    setPlot(g, 8, 'carrot', 1, {}); setPlot(g, 9, 'strawberry', 0.4);
    setPlot(g, 10, 'tomato', 0.7, { watered: true }); setPlot(g, 11, 'carrot', 0.2);
    g.tool = 'basket'; g.selectedCrop = 'pumpkin';
    g.message = 'Panen raya! Klik tanaman berlabel PANEN!, lalu jual semuanya.';
  } else if (name === 'season') {
    g.day = 26; g.coins = 342; g.water = 52;
    g.seeds = { strawberry: 0, carrot: 4, tomato: 1, sunflower: 1, pumpkin: 3 };
    g.produce = { strawberry: 2, carrot: 6, tomato: 3, sunflower: 1, pumpkin: 2 };
    setPlot(g, 0, 'pumpkin', 1, {}); setPlot(g, 1, 'pumpkin', 0.9, { watered: true });
    setPlot(g, 2, 'pumpkin', 0.7, { watered: true }); setPlot(g, 3, 'carrot', 1, {});
    setPlot(g, 4, 'carrot', 0.85, { watered: true }); setPlot(g, 5, 'carrot', 0.5);
    setPlot(g, 6, 'tomato', 0.6, { watered: true }); setPlot(g, 7, 'tomato', 0.3);
    setPlot(g, 8, 'sunflower', 0.8, { watered: true }); setPlot(g, 9, 'strawberry', 0.35);
    setPlot(g, 10, 'pumpkin', 0.45); setPlot(g, 11, 'carrot', 0.15, { watered: true });
    g.tool = 'trowel'; g.selectedCrop = 'pumpkin';
    g.message = 'Musim Gugur, hari ke-26 — Labu tumbuh 1,5x lebih cepat sekarang!';
  }
  g.harvests = Object.values(g.produce).reduce((a, b) => a + b, 0);
  g.planted = g.plots.filter((p) => p.crop).length;
}

export const SHOTS = ['start', 'water', 'harvest', 'season'];
