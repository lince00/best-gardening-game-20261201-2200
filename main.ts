// Kebun Empat Musim — entrypoint (Node 22, standard library only).
// Menyalin game/ + screenshots/ ke /output lalu menulis /output/dossier.json
// dengan buildDossier dari vendor/makefun-game.ts (tidak diubah).
// Lokal: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps dari scorer: maks 4 screenshot @ 256 KiB, game maks 993 file / 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const walk = (p: string, shown: string) => {
    let entries;
    try { entries = readdirSync(p, { withFileTypes: true }); }
    catch { found.push(`dossier: ${shown} cannot be read`); return; }
    for (const e of entries) {
      const fp = join(p, e.name), sp = `${shown}/${e.name}`;
      if (e.isDirectory()) walk(fp, sp);
      else {
        try {
          const st = lstatSync(fp);
          if (sp.length > 1000) found.push(`dossier cap: ${sp} path over 1000 bytes`);
          if (st.size > 50331648) found.push(`dossier cap: ${sp} over 48 MiB`);
        } catch { found.push(`dossier: ${sp} cannot be read`); }
      }
    }
  };
  walk(join(dir, 'game'), 'game');
  return found;
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier written:', join(out, 'dossier.json'));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const extra = listRefusals(out);
  console.error('dossier refused:', err.message);
  for (const r of extra) console.error(' ', r);
  process.exitCode = 1;
}
