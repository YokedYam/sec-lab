// Shared randomness helpers for the question banks.
//
// Two problems this fixes. The banks were written with the correct answer
// sitting in the same slot far too often (65% of the exam bank was choice B,
// 75% of the quiz bank was choice A), which is a pattern you can pass on
// without knowing the material. And drawing a fresh random sample every
// attempt meant the same questions kept coming back while others never
// appeared. Both are fixed here rather than by rewriting the question data.

export interface Answerable {
  id: string;
  choices: string[];
  answer: number;
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Permute a question's choices and move the answer index with them. Call this
// once when a question enters the queue, never during render, or the choices
// would jump around under the cursor.
export function withShuffledChoices<T extends Answerable>(q: T): T {
  const order = shuffle(q.choices.map((_, i) => i));
  return {
    ...q,
    choices: order.map((i) => q.choices[i]),
    answer: order.indexOf(q.answer),
  };
}

export function shuffleAllChoices<T extends Answerable>(items: readonly T[]): T[] {
  return items.map(withShuffledChoices);
}

// -------------------------------------------------------------- fresh draws

const seenKey = (bankKey: string) => `seclab.seen.${bankKey}`;

function readSeen(bankKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(seenKey(bankKey));
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function writeSeen(bankKey: string, ids: Iterable<string>): void {
  try {
    localStorage.setItem(seenKey(bankKey), JSON.stringify([...ids]));
  } catch {
    // Private browsing or a full quota. Losing the history is harmless.
  }
}

export function resetSeen(bankKey: string): void {
  try {
    localStorage.removeItem(seenKey(bankKey));
  } catch {
    // Nothing to do.
  }
}

export function seenCount(bankKey: string): number {
  return readSeen(bankKey).size;
}

/**
 * Draw `count` items, taking questions you have not been served yet before
 * falling back to ones you have. Every question in the bank gets used once
 * before any of them repeat. Pass a bankKey to keep separate histories for
 * separate banks.
 */
export function drawFresh<T extends { id: string }>(bank: readonly T[], count: number, bankKey: string): T[] {
  const seen = readSeen(bankKey);
  const unseen = bank.filter((q) => !seen.has(q.id));
  const used = bank.filter((q) => seen.has(q.id));

  const want = Math.min(count, bank.length);
  let picked = shuffle(unseen).slice(0, want);

  if (picked.length < want) {
    // The unseen pool ran dry, so the history rolls over. Top up from the
    // already-seen pile and start the next cycle from just this draw.
    const topUp = shuffle(used).slice(0, want - picked.length);
    picked = shuffle([...picked, ...topUp]);
    writeSeen(bankKey, picked.map((q) => q.id));
    return picked;
  }

  writeSeen(bankKey, [...seen, ...picked.map((q) => q.id)]);
  return picked;
}

// Draw a set that matches the real exam's domain weighting instead of taking a
// flat random sample. The bank will never be perfectly weighted by hand, and
// padding it just to fix the ratio would mean writing filler questions. This
// fixes the ratio at draw time instead, so the bank can grow unevenly and a
// session still feels like the real thing.
//
// Domains that cannot fill their quota give the shortfall back, and the
// remaining slots are filled from whatever is left, so the session is always
// the requested size when the bank is big enough.
export function drawWeighted<T extends Answerable & { domain: string }>(
  pool: readonly T[],
  size: number,
  weights: { id: string; weight: number }[],
  bankKey: string
): T[] {
  const total = weights.reduce((n, w) => n + w.weight, 0) || 1;
  const byDomain = new Map<string, T[]>();
  for (const q of pool) {
    const list = byDomain.get(q.domain) ?? [];
    list.push(q);
    byDomain.set(q.domain, list);
  }

  const picked: T[] = [];
  const takenIds = new Set<string>();
  for (const w of weights) {
    const want = Math.round((w.weight / total) * size);
    const got = drawFresh(byDomain.get(w.id) ?? [], want, `${bankKey}.${w.id}`);
    for (const q of got) {
      picked.push(q);
      takenIds.add(q.id);
    }
  }

  // Top up from anything not already chosen if rounding or a thin domain left
  // the session short.
  if (picked.length < size) {
    const rest = shuffle(pool.filter((q) => !takenIds.has(q.id)));
    picked.push(...rest.slice(0, size - picked.length));
  }

  return shuffle(picked).slice(0, size);
}
