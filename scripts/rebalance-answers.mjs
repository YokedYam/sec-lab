#!/usr/bin/env node
// Spread the correct answer evenly across the choice slots.
//
// Writing questions by hand always drifts: you think of the right answer first
// and it ends up in slot A or B far more often than chance. Both the quiz and
// the exam shuffle choices at runtime so a user never sees the pattern, but the
// source file should not teach the next contributor to write biased banks.
// A test in content.test.ts fails the build if any slot holds half the bank.
//
// Run: node scripts/rebalance-answers.mjs
// It rotates each question's choices and moves the answer index with them, so
// the content is untouched and only the ordering changes.

import { readFileSync, writeFileSync } from 'node:fs';

const FILES = ['src/quizData.ts', 'src/examData.ts'];

/** Split a JS array body on top-level commas, respecting quotes and brackets. */
function splitTop(s) {
  const out = [];
  let buf = '';
  let depth = 0;
  let quote = null;
  let esc = false;
  for (const ch of s) {
    if (esc) { buf += ch; esc = false; continue; }
    if (ch === '\\') { buf += ch; esc = true; continue; }
    if (quote) {
      buf += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; buf += ch; continue; }
    if (ch === '[' || ch === '{' || ch === '(') depth++;
    else if (ch === ']' || ch === '}' || ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(buf); buf = ''; }
    else buf += ch;
  }
  if (buf.trim()) out.push(buf);
  return out;
}

/** Index of the ] that closes the [ at `open`, skipping quoted text. */
function matchBracket(src, open) {
  let depth = 0;
  let quote = null;
  let esc = false;
  for (let k = open; k < src.length; k++) {
    const ch = src[k];
    if (esc) { esc = false; continue; }
    if (ch === '\\') { esc = true; continue; }
    if (quote) { if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (ch === '[') depth++;
    else if (ch === ']') { depth--; if (depth === 0) return k; }
  }
  return -1;
}

const CHOICES = /\n\s*choices: \[/g;
const ANSWER = /,?\s*\n\s*answer: (\d+),/y;

function rebalance(path, startTarget) {
  const src = readFileSync(path, 'utf8');
  const out = [];
  let i = 0;
  let target = startTarget;
  let rotated = 0;

  for (;;) {
    CHOICES.lastIndex = i;
    const m = CHOICES.exec(src);
    if (!m) { out.push(src.slice(i)); break; }

    const open = m.index + m[0].length - 1;
    const close = matchBracket(src, open);
    if (close === -1) { out.push(src.slice(i)); break; }

    ANSWER.lastIndex = close + 1;
    const am = ANSWER.exec(src);
    if (!am) { out.push(src.slice(i, close + 1)); i = close + 1; continue; }

    let items = splitTop(src.slice(open + 1, close));
    const n = items.length;
    const current = Number(am[1]);
    const want = target % n;
    target++;

    const shift = ((current - want) % n + n) % n;
    if (shift) { items = items.slice(shift).concat(items.slice(0, shift)); rotated++; }

    out.push(src.slice(i, open + 1), items.join(','), ']');
    out.push(am[0].replace(/answer: \d+,/, `answer: ${want},`));
    i = am.index + am[0].length;
  }

  writeFileSync(path, out.join(''));
  console.log(`${path}: rotated ${rotated}`);
  return target;
}

let t = 0;
for (const f of FILES) t = rebalance(f, t);
console.log('Done. Run `npm test` to confirm the distribution check passes.');
