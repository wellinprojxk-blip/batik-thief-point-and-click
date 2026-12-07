// Assemble the entry: game/ + screenshots/ -> the output directory, then write
// dossier.json with make.fun's own buildDossier. Node standard library only, no
// network, and byte-identical on every run.
//
//   node main.ts                      writes /output
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory itself is never removed (it is a mount point in the
// grader); only the entries inside it are cleared.

import { buildDossier } from './vendor/makefun-game.ts';
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const outputDir = resolve(root, process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  const entries = readdirSync(from, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) {
      copyTree(source, target);
    } else if (entry.isFile()) {
      if (!statSync(source).isFile()) throw new Error(`not a plain file: ${relative(root, source)}`);
      copyFileSync(source, target);
    } else {
      throw new Error(`not a plain file: ${relative(root, source)}`);
    }
  }
}

mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

copyTree(join(root, 'game'), join(outputDir, 'game'));
copyTree(join(root, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`wrote ${join(outputDir, 'game')}`);
console.log(`wrote ${join(outputDir, 'screenshots')}`);
console.log(`wrote ${join(outputDir, 'dossier.json')} — ${dossier.length} bytes`);
