// Shoot the four screenshots from shots.json at 1280x800, then convert them to
// JPEG quality 90 with tools/to-jpg.py.
//
//   node serve.ts --port 8080        (in another terminal or background)
//   node tools/capture.mjs
//
// Playwright is imported statically from the locally installed playwright-core;
// nothing is installed or fetched here. GAME_URL may point at another server.

import { chromium } from '../../node_modules/playwright-core/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const base = (process.env.GAME_URL ?? 'http://127.0.0.1:8080/').replace(/\?.*$/, '');
const tmp = join(root, 'tools', '.tmp');

mkdirSync(tmp, { recursive: true });
mkdirSync(join(root, 'screenshots'), { recursive: true });
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });

for (const shot of shots) {
  await page.goto(new URL(shot.query, base).href, { waitUntil: 'load' });
  await page.waitForSelector('#scene');
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(450);
  const png = join(tmp, shot.name.replace(/\.jpg$/i, '.png'));
  await page.screenshot({ path: png, type: 'png', clip: { x: 0, y: 0, width: 1280, height: 800 } });
  const jpg = join(root, 'screenshots', shot.name);
  execFileSync('python3', [join(root, 'tools', 'to-jpg.py'), png, jpg], { stdio: 'inherit' });
  console.log(`shot ${shot.name}`);
}

await browser.close();
