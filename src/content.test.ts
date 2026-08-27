import { describe, it, expect } from 'vitest';
import { ALL_QUIZ, EASY_QUIZ, MEDIUM_QUIZ } from './quizData';
import { EXAM_BANK } from './examData';
import { FLASHCARDS } from './flashcardData';
import { PBQS } from './pbqData';
import { MATCH_SETS, ROUND_PAIRS } from './matchData';
import { CONFUSION_SETS } from './confusionData';
import { CONTROLS, CATEGORIES, FUNCTIONS } from './controlsData';
import { PROTOCOL_PAIRS, STANDALONE_PORTS } from './protocolDrillData';
import { TOPICS } from './topics';
import { LECTURES, TOPIC_LECTURES, lectureResourcesForQuestion } from './lectureResources';
import { DOMAINS, norm, riskFacts, sameNum } from './study';
import { OBJECTIVES, MAPPED_TOPICS, objectiveById } from './objectives';
import type { TopicId } from './study';

const DOMAIN_IDS = new Set(DOMAINS.map((d) => d.id));
const TOPIC_IDS = new Set(TOPICS.map((t) => t.id));
const LECTURE_IDS = new Set(Object.keys(LECTURES));

// Collect every string value reachable from a value (deep walk).
function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

const ALL_CONTENT = [
  OBJECTIVES,
  ALL_QUIZ, EXAM_BANK, FLASHCARDS, PBQS, MATCH_SETS,
  CONFUSION_SETS, CONTROLS, CATEGORIES, FUNCTIONS,
  PROTOCOL_PAIRS, STANDALONE_PORTS, TOPICS,
];

describe('House style', () => {
  // The one rule that never bends. An em dash in shipped copy is the fastest
  // tell that a human did not write it.
  it('has no em dashes anywhere in the content', () => {
    for (const bank of ALL_CONTENT) {
      const offenders = collectStrings(bank).filter((s) => s.includes('—'));
      expect(offenders).toEqual([]);
    }
  });
  it('has no en dashes used as punctuation either', () => {
    for (const bank of ALL_CONTENT) {
      const offenders = collectStrings(bank).filter((s) => / – /.test(s));
      expect(offenders).toEqual([]);
    }
  });
});

describe('Quiz bank', () => {
  it('splits cleanly into easy and medium', () => {
    expect(EASY_QUIZ.every((q) => q.difficulty === 'easy')).toBe(true);
    expect(MEDIUM_QUIZ.every((q) => q.difficulty === 'medium')).toBe(true);
    expect(ALL_QUIZ.length).toBe(EASY_QUIZ.length + MEDIUM_QUIZ.length);
  });
  it('has unique ids across quiz and exam banks', () => {
    const ids = [...ALL_QUIZ, ...EXAM_BANK].map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('keeps every answer index inside its choices', () => {
    for (const q of [...ALL_QUIZ, ...EXAM_BANK]) {
      expect(q.choices.length).toBeGreaterThanOrEqual(2);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.choices.length);
    }
  });
  it('tags every question with a real domain and a real topic', () => {
    for (const q of [...ALL_QUIZ, ...EXAM_BANK]) {
      expect(DOMAIN_IDS.has(q.domain)).toBe(true);
      expect(TOPIC_IDS.has(q.topic)).toBe(true);
      expect(q.question.trim().length).toBeGreaterThan(0);
      expect(q.explanation.trim().length).toBeGreaterThan(0);
    }
  });
  it('gives every question at least one lecture to fall back on', () => {
    for (const q of [...ALL_QUIZ, ...EXAM_BANK]) {
      expect(lectureResourcesForQuestion(q).length).toBeGreaterThan(0);
    }
  });
  it('does not park the correct answer in one slot', () => {
    // Guards the bias that made 65 percent of the old Net+ exam bank choice B.
    const counts = [0, 0, 0, 0, 0];
    for (const q of [...ALL_QUIZ, ...EXAM_BANK]) counts[q.answer]++;
    const total = ALL_QUIZ.length + EXAM_BANK.length;
    for (const n of counts) expect(n / total).toBeLessThan(0.5);
  });
});

describe('Topics and lectures', () => {
  it('gives every topic a lecture mapping', () => {
    for (const t of TOPICS) {
      const ids = TOPIC_LECTURES[t.id];
      expect(ids, `no lectures mapped for ${t.id}`).toBeTruthy();
      expect(ids.length).toBeGreaterThan(0);
    }
  });
  it('points every mapped lecture id at a real video', () => {
    for (const [topic, ids] of Object.entries(TOPIC_LECTURES)) {
      for (const id of ids) {
        expect(LECTURE_IDS.has(id), `${topic} references missing lecture ${id}`).toBe(true);
      }
    }
  });
  it('covers every TopicId with a topic card', () => {
    const mapped = Object.keys(TOPIC_LECTURES) as TopicId[];
    for (const id of mapped) expect(TOPIC_IDS.has(id), `no topic card for ${id}`).toBe(true);
    expect(TOPICS.length).toBe(mapped.length);
  });
  it('builds real Professor Messer URLs', () => {
    for (const l of Object.values(LECTURES)) {
      expect(l.url).toMatch(/^https:\/\/www\.professormesser\.com\/security-plus\/sy0-701\/sy0-701-video\/[a-z0-9-]+\/$/);
      expect(l.section).toMatch(/^\d\.\d$/);
    }
  });
});

describe('Confusion pairs', () => {
  it('has unique set and cue ids', () => {
    const setIds = CONFUSION_SETS.map((s) => s.id);
    expect(new Set(setIds).size).toBe(setIds.length);
    const cueIds = CONFUSION_SETS.flatMap((s) => s.cues.map((c) => c.id));
    expect(new Set(cueIds).size).toBe(cueIds.length);
  });
  it('points every cue at a term that exists in its own set', () => {
    for (const set of CONFUSION_SETS) {
      const terms = new Set(set.terms.map((t) => t.id));
      for (const cue of set.cues) {
        expect(terms.has(cue.term), `${cue.id} points at unknown term ${cue.term}`).toBe(true);
      }
    }
  });
  it('gives every set at least two terms and a cue for each', () => {
    for (const set of CONFUSION_SETS) {
      expect(set.terms.length).toBeGreaterThanOrEqual(2);
      // Every term must be the answer to at least one cue, or one option is
      // never correct and the drill teaches the wrong thing by elimination.
      const answered = new Set(set.cues.map((c) => c.term));
      for (const t of set.terms) {
        expect(answered.has(t.id), `${set.id}: term ${t.id} is never a correct answer`).toBe(true);
      }
    }
  });
  it('tags every set with a real domain and topic', () => {
    for (const set of CONFUSION_SETS) {
      expect(DOMAIN_IDS.has(set.domain)).toBe(true);
      expect(TOPIC_IDS.has(set.topic)).toBe(true);
      expect(set.tell.trim().length).toBeGreaterThan(10);
    }
  });
});

describe('Control grid', () => {
  it('has unique ids and valid axes', () => {
    const ids = CONTROLS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cats = new Set(CATEGORIES.map((c) => c.id));
    const fns = new Set(FUNCTIONS.map((f) => f.id));
    for (const c of CONTROLS) {
      expect(cats.has(c.category)).toBe(true);
      expect(fns.has(c.function)).toBe(true);
      expect(c.why.trim().length).toBeGreaterThan(0);
    }
  });
  it('covers every category and every function at least once', () => {
    for (const c of CATEGORIES) {
      expect(CONTROLS.some((x) => x.category === c.id), `no control is ${c.id}`).toBe(true);
    }
    for (const f of FUNCTIONS) {
      expect(CONTROLS.some((x) => x.function === f.id), `no control is ${f.id}`).toBe(true);
    }
  });
});

describe('Protocol drill', () => {
  it('accepts its own secure protocol name', () => {
    // The drill grades typed input against `accept`. If the canonical
    // abbreviation is not in that list, the correct answer is marked wrong.
    for (const p of PROTOCOL_PAIRS) {
      expect(
        p.accept.some((a) => norm(a) === norm(p.secure.abbr)),
        `${p.id}: "${p.secure.abbr}" is not in its own accept list`
      ).toBe(true);
    }
  });
  it('has unique ids and real-looking ports', () => {
    const ids = PROTOCOL_PAIRS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of [...PROTOCOL_PAIRS.map((x) => x.secure), ...PROTOCOL_PAIRS.map((x) => x.insecure)]) {
      for (const port of p.port.split('/')) {
        const n = Number(port);
        expect(n).toBeGreaterThan(0);
        expect(n).toBeLessThanOrEqual(65535);
      }
    }
  });
});

describe('PBQs', () => {
  it('has unique ids and valid domains', () => {
    const ids = PBQS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PBQS) expect(DOMAIN_IDS.has(p.domain)).toBe(true);
  });
  it('points every suggested topic at a real topic card', () => {
    for (const p of PBQS) {
      for (const t of p.topics ?? []) {
        expect(TOPIC_IDS.has(t), `${p.id} references unknown topic ${t}`).toBe(true);
      }
    }
  });
  it('keeps match answers inside the offered options', () => {
    for (const p of PBQS) {
      if (p.kind !== 'match') continue;
      for (const prompt of p.prompts) {
        expect(p.options, `${p.id}/${prompt.id}`).toContain(prompt.correct);
      }
    }
  });
  it('keeps categorize answers inside the offered buckets', () => {
    for (const p of PBQS) {
      if (p.kind !== 'categorize') continue;
      for (const item of p.items) {
        expect(p.buckets, `${p.id}/${item.id}`).toContain(item.bucket);
      }
    }
  });
  it('gives recall prompts at least one accepted answer', () => {
    for (const p of PBQS) {
      if (p.kind !== 'recall') continue;
      for (const prompt of p.prompts) {
        expect(prompt.accept.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('Match sets', () => {
  it('has enough pairs per set to fill a round', () => {
    for (const set of MATCH_SETS) {
      expect(set.pairs.length, `${set.id} cannot fill a round`).toBeGreaterThanOrEqual(ROUND_PAIRS);
    }
  });
  it('has no duplicate terms or definitions inside a set', () => {
    for (const set of MATCH_SETS) {
      const terms = set.pairs.map((p) => p.term);
      const defs = set.pairs.map((p) => p.def);
      expect(new Set(terms).size, `${set.id} has a duplicate term`).toBe(terms.length);
      expect(new Set(defs).size, `${set.id} has a duplicate definition`).toBe(defs.length);
    }
  });
});

describe('Risk math', () => {
  it('computes SLE and ALE the way CompTIA defines them', () => {
    const f = riskFacts(200000, 0.3, 0.1);
    expect(f.sle).toBe(60000);
    expect(f.ale).toBeCloseTo(6000, 6);
  });
  it('treats "once every four years" as an ARO of 0.25', () => {
    // The inversion that costs people the question.
    const f = riskFacts(100000, 1, 1 / 4);
    expect(f.aro).toBe(0.25);
    expect(f.ale).toBe(25000);
  });
  it('accepts typed answers with dollar signs and commas', () => {
    expect(sameNum('$60,000', 60000)).toBe(true);
    expect(sameNum('60000', 60000)).toBe(true);
    expect(sameNum('0.25', 0.25)).toBe(true);
    expect(sameNum('4', 0.25)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Coverage against CompTIA's own objective list. This is the guarantee that the
// tool does not quietly skip the boring parts of the exam.
// ---------------------------------------------------------------------------

describe('Official objective coverage', () => {
  it('has all 28 sub-objectives, five domains, weights summing to 100', () => {
    expect(OBJECTIVES.length).toBe(28);
    const byDomain = new Map<string, number>();
    for (const o of OBJECTIVES) byDomain.set(o.domain, (byDomain.get(o.domain) ?? 0) + 1);
    expect([...byDomain.keys()].sort()).toEqual(['1.0', '2.0', '3.0', '4.0', '5.0']);
    expect(DOMAINS.reduce((n, d) => n + d.weight, 0)).toBe(100);
  });

  it('backs every objective with at least one topic card', () => {
    for (const o of OBJECTIVES) {
      expect(o.topics.length, `objective ${o.id} has no topics`).toBeGreaterThan(0);
      for (const t of o.topics) {
        expect(TOPIC_IDS.has(t), `objective ${o.id} references unknown topic ${t}`).toBe(true);
      }
    }
  });

  it('maps every topic card to at least one objective', () => {
    // A topic nobody can reach from the objective list is a topic the exam
    // does not ask about, which means it should not exist here.
    for (const t of TOPICS) {
      expect(MAPPED_TOPICS.has(t.id), `topic ${t.id} is not under any objective`).toBe(true);
    }
  });

  it('agrees with itself on which objective a topic belongs to', () => {
    for (const t of TOPICS) {
      const owning = OBJECTIVES.filter((o) => o.topics.includes(t.id)).map((o) => o.id);
      expect(owning, `topic ${t.id} claims ${t.objective}`).toContain(t.objective);
    }
  });

  it('asks at least one question about every objective', () => {
    // The real coverage bar. If this fails, some slice of the exam has topic
    // cards but nothing that actually tests you on it.
    const asked = new Set<string>();
    for (const q of [...ALL_QUIZ, ...EXAM_BANK]) if (q.objective) asked.add(q.objective);
    for (const p of PBQS) if (p.objective) asked.add(p.objective);
    const missing = OBJECTIVES.filter((o) => !asked.has(o.id)).map((o) => o.id);
    expect(missing, `no question covers objective(s): ${missing.join(', ')}`).toEqual([]);
  });

  it('tags every question with a real objective number', () => {
    for (const q of [...ALL_QUIZ, ...EXAM_BANK]) {
      expect(q.objective, `${q.id} has no objective`).toBeTruthy();
      expect(objectiveById(q.objective!), `${q.id} claims unknown objective ${q.objective}`).toBeTruthy();
    }
  });

  it('keeps a question objective inside its own domain', () => {
    for (const q of [...ALL_QUIZ, ...EXAM_BANK]) {
      const o = objectiveById(q.objective!);
      expect(o!.domain, `${q.id} is tagged domain ${q.domain} but objective ${q.objective}`).toBe(q.domain);
    }
  });
});

describe('House voice', () => {
  // The humanizer prompt, enforced. These phrases are the tells Johnny asked to
  // never see, so they fail the build rather than getting caught in review.
  const BANNED = [
    'delve', 'rich tapestry', "it's important to note", 'it is important to note',
    "in today's fast-paced", 'here’s the thing', "here's the thing",
    'let us be real', "let's be real", 'real talk', 'and honestly?',
    'navigating the', 'in the realm of', 'it is worth noting',
  ];
  it('contains none of the banned AI tells', () => {
    for (const bank of ALL_CONTENT) {
      const strings = collectStrings(bank).map((s) => s.toLowerCase());
      for (const phrase of BANNED) {
        const hit = strings.find((s) => s.includes(phrase));
        expect(hit, `banned phrase "${phrase}" in: ${hit}`).toBeUndefined();
      }
    }
  });
});
