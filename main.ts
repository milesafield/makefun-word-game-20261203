// Letterfall — a make.fun word-game entry (Node 22, standard library only).
//
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html and its plain scripts, no library, no
// network request). This program hands it in: it copies game/ and
// screenshots/ from beside this file into the output directory and writes
// output/dossier.json, the summary the judge reads, with the vendored
// make.fun library (vendor/makefun-game.ts).
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080,
// or open game/index.html straight from the disk.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Grader note: in the grader /output is a root-owned mount point and this
// program runs as an unprivileged user, so it must never remove, rename or
// chmod /output itself — only the entries inside it. Copied files keep the
// repository's read-only modes, so directories are made writable before
// anything inside them is removed, and every file and directory handed in
// is chmodded explicitly (files 0644, directories 0755) instead of relying
// on the umask.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

// Pre-flight: the two things the dossier is built from must be here.
for (const [dir, what] of [[gameDir, 'game/'], [shotsDir, 'screenshots/']] as const) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    console.error(`main.ts: ${what} is missing beside main.ts — nothing to hand in.`);
    process.exit(1);
  }
}

// Make a directory tree writable, top-down, so read-only copies can be
// removed or replaced, and fix every mode explicitly (files 0644,
// directories 0755) instead of relying on the umask. Never called on the
// output directory itself.
function makeWritableTree(root: string): void {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      makeWritableTree(path);
      chmodSync(path, 0o755);
    } else if (entry.isFile()) {
      chmodSync(path, 0o644);
    }
  }
  chmodSync(root, 0o755);
}

// Clear only the entries inside the output directory, never the directory.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out, { withFileTypes: true })) {
  const path = join(out, entry.name);
  if (entry.isDirectory()) {
    makeWritableTree(path);
    rmSync(path, { recursive: true, force: true });
  } else {
    rmSync(path, { force: true });
  }
}

// Copy the game and its screenshots in, then fix the modes the copies kept.
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
makeWritableTree(join(out, 'game'));
makeWritableTree(join(out, 'screenshots'));

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
  const shotCount = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  console.log(`Letterfall handed in: game/ + ${shotCount} screenshot(s) + dossier.json (${dossier.length} bytes) -> ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
