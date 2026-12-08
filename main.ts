// SUNRISE DERBY — entry program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output directory
// (MAKEFUN_OUTPUT_DIR, else OUT_DIR, else /output) and writes
// /output/dossier.json with the vendored make.fun library, exactly as the
// kit's starter does. It never deletes anything: the output directory is
// the grader's mount point, so only files inside it are ever written.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

// Entry point layout: game/ (static, offline), screenshots/ (4 JPEGs, the
// first by name is the cover), vendor/makefun-game.ts (kit copy, unchanged),
// LICENSE (MIT). The program copies game/ + screenshots/ and writes the
// dossier; it never deletes the output directory (L-GRADE-01).
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`sunrise-derby: wrote ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

function refusalReport(dir: string, root: 'game', caps: DossierCaps, err: Error): string {
  const found: string[] = [];
  const shotsDir = join(dir, 'screenshots');
  try {
    for (const e of readdirSync(shotsDir, { withFileTypes: true })) {
      if (!e.isFile() || e.name.startsWith('.')) continue;
      const p = join(shotsDir, e.name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(e.name)) found.push(`dossier: screenshots/${e.name}: bad name`);
      if (lstatSync(p).size > 262144) found.push(`dossier cap: screenshots/${e.name} over 256 KiB`);
      const head = Buffer.alloc(8);
      const fd = openSync(p, 'r');
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${e.name} is neither PNG nor JPEG`);
      }
    }
  } catch { found.push('dossier: screenshots/ cannot be read'); }
  const gameDir = join(dir, root);
  try {
    const idx = join(gameDir, 'index.html');
    if (!existsSync(idx)) found.push('dossier: game/index.html is missing');
    else if (lstatSync(idx).size > INDEX_HTML_MAX_BYTES) found.push('dossier cap: game/index.html over 1 MiB');
  } catch { found.push('dossier: game/ cannot be read'); }
  void caps;
  void GAME_PATH_MAX_BYTES;
  void DOSSIER_MAX_BYTES;
  void DOSSIER_MAX_IMAGES;
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} ${found.length === 1 ? 'reason' : 'reasons'}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
