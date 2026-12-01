// Kebun Empat Musim — tuning & data. Semua angka game ada di sini.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Layout
export const TOP_H = 64;            // bilah atas: judul, koin, kalender musim
export const SIDE_W = 232;          // panel kiri: alat, toko benih, tangki, tombol
export const BOTTOM_H = 86;         // bilah bawah: inventaris panen + pesan
export const GARDEN = { x: SIDE_W + 14, y: TOP_H + 12, w: CANVAS_W - SIDE_W - 28, h: CANVAS_H - TOP_H - BOTTOM_H - 24 };
export const COLS = 4;
export const ROWS = 3;
export const PLOT_GAP = 14;

export const DAYS_PER_SEASON = 10;
export const TOTAL_DAYS = 40;
export const GOAL_COINS = 500;
export const WATER_MAX = 100;
export const WATER_PER_PLOT = 12;
export const RAIN_CHANCE = 0.22;
export const PEST_CHANCE = 0.28;

export const SEASONS = [
  { id: 'spring', name: 'Semi',   color: '#7ec850', dark: '#4c8a2e', days: 'Hari 1–10' },
  { id: 'summer', name: 'Panas',  color: '#f2c230', dark: '#b98a12', days: 'Hari 11–20' },
  { id: 'autumn', name: 'Gugur',  color: '#e07b39', dark: '#a34d16', days: 'Hari 21–30' },
  { id: 'winter', name: 'Dingin', color: '#7fb6d9', dark: '#3f6f92', days: 'Hari 31–40' },
];

// Tanaman: harga benih, harga jual, hari tumbuh (butuh hari disiram), faktor musim.
export const CROPS = [
  {
    id: 'strawberry', name: 'Stroberi', seedPrice: 4, sellPrice: 9, growDays: 3,
    seasons: { spring: 1.5, summer: 1.0, autumn: 0.8, winter: 0.5 },
    leaf: '#3f9e4d', fruit: '#e8354f', desc: 'Cepat panen, suka Semi',
  },
  {
    id: 'carrot', name: 'Wortel', seedPrice: 5, sellPrice: 12, growDays: 4,
    seasons: { spring: 1.0, summer: 1.0, autumn: 1.3, winter: 1.0 },
    leaf: '#4da34d', fruit: '#ef7d1a', desc: 'Tahan Dingin, suka Gugur',
  },
  {
    id: 'tomato', name: 'Tomat', seedPrice: 6, sellPrice: 15, growDays: 5,
    seasons: { spring: 1.0, summer: 1.5, autumn: 0.8, winter: 0.5 },
    leaf: '#2f7d32', fruit: '#d92626', desc: 'Manis di Panas',
  },
  {
    id: 'sunflower', name: 'Bunga Matahari', seedPrice: 7, sellPrice: 16, growDays: 5,
    seasons: { spring: 1.0, summer: 1.5, autumn: 1.0, winter: 0.4 },
    leaf: '#3c8a3c', fruit: '#f7c948', desc: 'Tinggi, suka Panas',
  },
  {
    id: 'pumpkin', name: 'Labu', seedPrice: 10, sellPrice: 26, growDays: 7,
    seasons: { spring: 0.8, summer: 1.0, autumn: 1.5, winter: 0.5 },
    leaf: '#2e7d32', fruit: '#e8821e', desc: 'Besar & mahal, raja Gugur',
  },
];

export const TOOLS = [
  { id: 'trowel', name: 'Sekop', key: 'Q', hint: 'Tanam benih' },
  { id: 'can', name: 'Ember Siram', key: 'W', hint: 'Siram bedeng' },
  { id: 'basket', name: 'Keranjang', key: 'E', hint: 'Panen' },
];

export const START = {
  coins: 40,
  seeds: { strawberry: 3, carrot: 2, tomato: 2, sunflower: 1, pumpkin: 1 },
};
