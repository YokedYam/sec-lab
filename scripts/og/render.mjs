#!/usr/bin/env node
// Renders the social share card to public/og-image.png at exactly 1200x630.
// HTML + headless Chromium rather than an image model: the text stays crisp,
// the palette matches the site tokens, and regenerating after a copy change
// is one command instead of a re-prompt.
//
// Run: node scripts/og/render.mjs
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../../public/og-image.png');

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await p.goto('file://' + resolve(here, 'card.html'), { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
await p.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await b.close();
console.log('wrote', out);
