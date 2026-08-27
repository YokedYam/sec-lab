import { describe, it, expect, beforeEach } from 'vitest';

// Vitest runs in node here, so the fresh-draw history has nowhere to live.
// A tiny in-memory stand-in is enough to exercise the real code path.
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size;
  },
} as Storage;

import { drawFresh, resetSeen, shuffle, shuffleAllChoices, withShuffledChoices, drawWeighted } from './shuffle';
import { EXAM_BANK } from './examData';
import { EASY_QUIZ, MEDIUM_QUIZ } from './quizData';

const q = (id: string) => ({ id, choices: ['a', 'b', 'c', 'd'], answer: 1 });

describe('choice shuffling', () => {
  it('keeps the correct answer pointing at the same text', () => {
    for (let i = 0; i < 500; i++) {
      const out = withShuffledChoices(q('x'));
      expect(out.choices).toHaveLength(4);
      expect(new Set(out.choices).size).toBe(4);
      expect(out.choices[out.answer]).toBe('b');
    }
  });

  it('spreads the correct answer across every slot', () => {
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < 4000; i++) counts[withShuffledChoices(q('x')).answer]++;
    // A fair 4-way split is 25% each. Anything inside 20 to 30 is noise.
    for (const c of counts) {
      expect(c / 4000).toBeGreaterThan(0.2);
      expect(c / 4000).toBeLessThan(0.3);
    }
  });

  it('flattens the real banks and never loses the correct answer', () => {
    for (const bank of [EXAM_BANK, EASY_QUIZ, MEDIUM_QUIZ]) {
      const counts = [0, 0, 0, 0, 0];
      // One pass over a small bank is pure coin-flip noise: a 12 question bank
      // can legitimately land 6 answers in the same slot. So average over many
      // shuffles, which is what actually tests the shuffle rather than luck.
      const runs = 200;
      for (let r = 0; r < runs; r++) {
        for (const item of shuffleAllChoices(bank)) {
          const source = bank.find((b) => b.id === item.id)!;
          // The correct answer must survive the permutation intact.
          expect(item.choices[item.answer]).toBe(source.choices[source.answer]);
          counts[item.answer]++;
        }
      }
      const worst = Math.max(...counts) / (bank.length * runs);
      expect(worst).toBeLessThan(0.35);
    }
  });
});

describe('fresh draws', () => {
  const KEY = 'test-bank';
  const bank = Array.from({ length: 30 }, (_, i) => ({ id: `q${i}` }));

  beforeEach(() => resetSeen(KEY));

  it('never repeats a question until the bank is exhausted', () => {
    const a = drawFresh(bank, 10, KEY);
    const b = drawFresh(bank, 10, KEY);
    const c = drawFresh(bank, 10, KEY);
    const ids = [...a, ...b, ...c].map((x) => x.id);
    expect(new Set(ids).size).toBe(30);
  });

  it('rolls over once every question has been served', () => {
    drawFresh(bank, 30, KEY);
    const next = drawFresh(bank, 10, KEY);
    expect(next).toHaveLength(10);
    expect(new Set(next.map((x) => x.id)).size).toBe(10);
  });

  it('caps the draw at the bank size', () => {
    expect(drawFresh(bank, 100, KEY)).toHaveLength(30);
  });
});

describe('shuffle', () => {
  it('keeps every element', () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffle(src);
    expect([...out].sort((a, b) => a - b)).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe('weighted exam draw', () => {
  const DOMAIN_WEIGHTS = [
    { id: '1.0', weight: 12 }, { id: '2.0', weight: 22 }, { id: '3.0', weight: 18 },
    { id: '4.0', weight: 28 }, { id: '5.0', weight: 20 },
  ];

  it('matches the real domain split even though the bank does not', () => {
    // The bank is 34 percent domain 4 by hand. The draw should still come out
    // near 28 percent, which is the whole point of weighting at draw time.
    const size = Math.min(90, EXAM_BANK.length);
    const drawn = drawWeighted(EXAM_BANK, size, DOMAIN_WEIGHTS, 'test-exam');
    expect(drawn.length).toBe(size);
    for (const w of DOMAIN_WEIGHTS) {
      const share = (drawn.filter((q) => q.domain === w.id).length / size) * 100;
      // Allow slack: a thin domain can legitimately fall short of its quota.
      expect(Math.abs(share - w.weight), `domain ${w.id} drawn at ${share.toFixed(1)}%`).toBeLessThan(8);
    }
  });

  it('never returns the same question twice in one draw', () => {
    const drawn = drawWeighted(EXAM_BANK, 90, DOMAIN_WEIGHTS, 'test-exam-dupes');
    const ids = drawn.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
