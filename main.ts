// Thanksgiving Farm Escape — the hand-in program (Node 22, standard library only).
//
// The game itself is the plain static files under game/ (game/index.html plus its
// ES modules: a side-scrolling Canvas 2D runner, no library, no network request),
// and the screenshots are the four JPEG renders under screenshots/. This program
// copies both folders into the output directory and writes dossier.json, the
// summary the judge reads, with the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output; inside the grader
// the program runs twice and both runs must write byte-identical output, so
// nothing here reads the clock, the environment or anything outside this repo.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyFolder(name) {
  const source = join(repoRoot, name);
  const target = join(outputDir, name);
  if (!existsSync(source)) throw new Error(`missing ${name}/ beside main.ts`);
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyFolder('game');
copyFolder('screenshots');

// The scorer's own caps (reference/gate.json): text_max_bytes shapes the dossier's
// bytes; the others refuse an entry the scorer would refuse — more than 4
// screenshots or one over 256 KiB, more than 993 files in game/ or 48 MiB of game
// files in all, or a path under game/ over 1000 bytes.
const shotNames = readdirSync(join(repoRoot, 'screenshots')).sort();
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shotNames.length}`);
}

writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
