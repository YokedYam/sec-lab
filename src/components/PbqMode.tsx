import { useEffect, useMemo, useState } from 'react';
import { PBQS } from '../pbqData';
import { TopologyPlacementDrill, DmzPlacementDrill } from './TopologyPlacementDrill';
import { FirewallAclDrill } from './FirewallAclDrill';
import { FirewallRuleBuilderDrill } from './FirewallRuleBuilderDrill';
import type { Pbq, MatchPbq, CategorizePbq, OrderPbq, RecallPbq, TeachbackPbq } from '../pbqData';
import { DOMAINS, domainName } from '../study';
import type { DomainId } from '../study';
import { topicById } from '../topics';
import { generateSimilarPbq } from '../ai';

interface Part {
  label: string;
  your: string;
  correct: string;
  ok: boolean;
  why?: string;
}
interface Grade {
  total: number;
  correct: number;
  parts: Part[];
  insight: string;
}

const KIND_LABEL: Record<Pbq['kind'], string> = {
  match: 'Matching',
  categorize: 'Drag-sort',
  order: 'Sequencing',
  recall: 'Type recall',
  teachback: 'Teach-back',
};

// PBQs are grouped by what you actually DO in them, not by domain, because the
// interaction is the thing you are practising. The domain rides along on the tile.
type PbqType = 'sim' | 'place' | 'config' | 'sort' | 'recall';

const TYPES: { id: PbqType; name: string; blurb: string; color: string }[] = [
  { id: 'sim', name: 'Exam simulations', blurb: 'full replicas of the real performance-based interface', color: '#c7102e' },
  { id: 'place', name: 'Diagram placement', blurb: 'put devices in the right security zone', color: '#f0883e' },
  { id: 'config', name: 'Configuration tasks', blurb: 'write and judge firewall rules', color: '#d94f8a' },
  { id: 'sort', name: 'Matching and sorting', blurb: 'name the attack, bucket the controls, order the response', color: '#e81f3f' },
  { id: 'recall', name: 'Written recall', blurb: 'type the answer from memory, no options to recognize', color: '#a06cd5' },
];

const PBQ_KIND_TYPE: Record<Pbq['kind'], PbqType> = {
  match: 'sort',
  categorize: 'sort',
  order: 'sort',
  recall: 'recall',
  teachback: 'recall',
};

interface DrillMeta {
  id: string;
  title: string;
  domain: DomainId;
  type: PbqType;
  blurb: string;
  accent: string;
  kind: string;
}

// Interactive drills that live in their own components rather than in pbqData.
// These three came over from the Net+ lab because Security+ asks the same
// questions: where does a public server go, and does this rule follow least
// privilege.
const DRILLS: DrillMeta[] = [
  { id: 'dmz-placement-drill', title: 'Screened Subnet (DMZ) PBQ', domain: '3.0', type: 'place', blurb: 'public services in the screened subnet, sensitive data inside', accent: '#f0883e', kind: 'Exam PBQ' },
  { id: 'topology-placement-drill', title: 'Device Placement PBQ', domain: '3.0', type: 'place', blurb: 'place the firewall, switch, access point and servers', accent: '#e0566d', kind: 'Exam PBQ' },
  { id: 'firewall-acl-drill', title: 'Firewall ACL PBQ', domain: '4.0', type: 'config', blurb: 'permit or deny each rule under least privilege', accent: '#d94f8a', kind: 'Exam PBQ' },
  { id: 'firewall-builder-drill', title: 'Firewall Rule Builder Sim', domain: '4.0', type: 'sim', blurb: 'write the rule set from scratch, not just permit or deny', accent: '#c7102e', kind: 'Exam sim' },
];

// Normalize a typed answer for forgiving comparison.
const normAns = (s: string): string =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9+/, ]/g, '')
    .replace(/\s+/g, ' ');

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function PbqMode({
  onResource,
  openRequest,
}: {
  onResource: (topic: string) => void;
  openRequest: string | null;
}) {
  const [activeId, setActiveId] = useState<string | null>(openRequest);
  const [extra, setExtra] = useState<Pbq[]>([]);
  const [genBusy, setGenBusy] = useState(false);
  const [genErr, setGenErr] = useState('');

  useEffect(() => {
    if (openRequest) setActiveId(openRequest);
  }, [openRequest]);

  const all = useMemo(() => [...PBQS, ...extra], [extra]);
  const active = all.find((p) => p.id === activeId) ?? null;

  const back = () => {
    setActiveId(null);
    setGenErr('');
  };

  const genSimilar = async () => {
    if (!active || genBusy) return;
    setGenBusy(true);
    setGenErr('');
    const res = await generateSimilarPbq(active);
    setGenBusy(false);
    if (!res.ok) {
      setGenErr(res.message);
      return;
    }
    setExtra((prev) => [...prev, res.value]);
    setActiveId(res.value.id);
  };

  if (activeId === 'dmz-placement-drill') return <DmzPlacementDrill onBack={back} />;
  if (activeId === 'topology-placement-drill') return <TopologyPlacementDrill onBack={back} />;
  if (activeId === 'firewall-acl-drill') return <FirewallAclDrill onBack={back} />;
  if (activeId === 'firewall-builder-drill') return <FirewallRuleBuilderDrill onBack={back} />;

  if (active) {
    return (
      <PbqRunner
        pbq={active}
        onBack={back}
        onResource={onResource}
        onGenerate={genSimilar}
        genBusy={genBusy}
        genErr={genErr}
      />
    );
  }

  // Everything on one hub, grouped by what you do in it.
  const tiles: DrillMeta[] = [
    ...DRILLS,
    ...all.map((p) => ({
      id: p.id,
      title: p.title,
      domain: p.domain,
      type: PBQ_KIND_TYPE[p.kind],
      blurb: p.instruction,
      accent: DOMAINS.find((d) => d.id === p.domain)?.color ?? '#c7102e',
      kind: KIND_LABEL[p.kind],
    })),
  ];

  return (
    <div className="study study-pbq">
      <div className="study-intro">
        <h1>Performance-Based Questions</h1>
        <p className="study-lead">
          The PBQs are where people lose Security+. They come first, they are worth more than a
          multiple choice item, and they eat your clock if you let them. Everything here is graded
          in the browser with per-item feedback, so you find out exactly which part you got wrong.
        </p>
        <p className="study-lead">
          Grouped by what you actually do, because the interaction is the thing worth practising.
        </p>
      </div>

      {TYPES.map((t) => {
        const group = tiles.filter((d) => d.type === t.id);
        if (group.length === 0) return null;
        return (
          <section key={t.id} className="pbq-group">
            <header className="pbq-group-head">
              <h2 style={{ color: t.color }}>{t.name}</h2>
              <span>{t.blurb}</span>
            </header>
            <div className="pbq-grid">
              {group.map((d) => (
                <button key={d.id} className="pbq-tile" onClick={() => setActiveId(d.id)}>
                  <span className="pbq-tile-kind" style={{ color: d.accent }}>
                    {d.kind}
                  </span>
                  <h3>{d.title}</h3>
                  <p>{d.blurb}</p>
                  <span className="pbq-tile-domain">
                    {d.domain} {domainName(d.domain)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function PbqRunner({ pbq, onBack, onResource, onGenerate, genBusy, genErr }: { pbq: Pbq; onBack: () => void; onResource: (c: string) => void; onGenerate: () => void; genBusy: boolean; genErr: string }) {
  const [grade, setGrade] = useState<Grade | null>(null);
  const accent = DOMAINS.find((d) => d.id === pbq.domain)?.color ?? '#c7102e';

  return (
    <div className="study study-pbq">
      <div className="quiz-statusbar">
        <div className="qs-left">
          <span className="qs-domain" style={{ color: accent }}>
            {KIND_LABEL[pbq.kind]} · {pbq.domain} {domainName(pbq.domain)}
            {pbq.objective ? ` · ${pbq.objective}` : ''}
          </span>
          {pbq.ai && <span className="qs-ai">AI generated</span>}
        </div>
        <div className="qs-right">
          <button className="btn small" onClick={onBack}>
            ← All PBQs
          </button>
        </div>
      </div>

      <div className="pbq-card">
        <h2 className="pbq-title">{pbq.title}</h2>
        <p className="pbq-scenario">{pbq.scenario}</p>
        <p className="pbq-instruction">{pbq.instruction}</p>

        {pbq.kind === 'match' && <MatchBody pbq={pbq} grade={grade} setGrade={setGrade} />}
        {pbq.kind === 'categorize' && <CategorizeBody pbq={pbq} grade={grade} setGrade={setGrade} />}
        {pbq.kind === 'order' && <OrderBody pbq={pbq} grade={grade} setGrade={setGrade} />}
        {pbq.kind === 'recall' && <RecallBody pbq={pbq} grade={grade} setGrade={setGrade} />}
        {pbq.kind === 'teachback' && <TeachbackBody pbq={pbq} grade={grade} setGrade={setGrade} />}
      </div>

      {grade && <Results grade={grade} pbq={pbq} onResource={onResource} onRetry={() => setGrade(null)} onGenerate={onGenerate} genBusy={genBusy} genErr={genErr} />}
    </div>
  );
}

// ---------- Match ----------
function MatchBody({ pbq, grade, setGrade }: { pbq: MatchPbq; grade: Grade | null; setGrade: (g: Grade) => void }) {
  const [ans, setAns] = useState<Record<string, string>>({});
  const locked = grade !== null;

  const submit = () => {
    const parts: Part[] = pbq.prompts.map((p) => {
      const your = ans[p.id] ?? '';
      return { label: p.text, your: your || '(blank)', correct: p.correct, ok: your === p.correct, why: p.why };
    });
    const correct = parts.filter((p) => p.ok).length;
    setGrade({ total: parts.length, correct, parts, insight: matchInsight(pbq, parts) });
  };

  return (
    <>
      <div className="match-rows">
        {pbq.prompts.map((p) => {
          const v = ans[p.id] ?? '';
          const state = locked ? (v === p.correct ? ' ok' : ' bad') : '';
          return (
            <div className={`match-row${state}`} key={p.id}>
              <span className="match-prompt">{p.text}</span>
              <select
                className="match-select"
                value={v}
                disabled={locked}
                onChange={(e) => setAns((a) => ({ ...a, [p.id]: e.target.value }))}
              >
                <option value="">Choose…</option>
                {pbq.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
      {!locked && <SubmitBar onSubmit={submit} disabled={Object.keys(ans).length < pbq.prompts.length} />}
    </>
  );
}

// ---------- Categorize ----------
function CategorizeBody({ pbq, grade, setGrade }: { pbq: CategorizePbq; grade: Grade | null; setGrade: (g: Grade) => void }) {
  const [ans, setAns] = useState<Record<string, string>>({});
  const locked = grade !== null;

  const submit = () => {
    const parts: Part[] = pbq.items.map((it) => {
      const your = ans[it.id] ?? '';
      return { label: it.text, your: your || '(blank)', correct: it.bucket, ok: your === it.bucket, why: it.why };
    });
    const correct = parts.filter((p) => p.ok).length;
    setGrade({ total: parts.length, correct, parts, insight: categorizeInsight(pbq, parts) });
  };

  return (
    <>
      <div className="cat-rows">
        {pbq.items.map((it) => {
          const v = ans[it.id] ?? '';
          const state = locked ? (v === it.bucket ? ' ok' : ' bad') : '';
          return (
            <div className={`cat-row${state}`} key={it.id}>
              <span className="cat-item">{it.text}</span>
              <div className="seg">
                {pbq.buckets.map((b) => (
                  <button
                    key={b}
                    className={v === b ? 'seg-btn active' : 'seg-btn'}
                    disabled={locked}
                    onClick={() => setAns((a) => ({ ...a, [it.id]: b }))}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {!locked && <SubmitBar onSubmit={submit} disabled={Object.keys(ans).length < pbq.items.length} />}
    </>
  );
}

// ---------- Order ----------
function OrderBody({ pbq, grade, setGrade }: { pbq: OrderPbq; grade: Grade | null; setGrade: (g: Grade) => void }) {
  const [order, setOrder] = useState<string[]>(() => {
    let s = shuffle(pbq.items.map((i) => i.id));
    // avoid handing back the already-correct order
    if (s.join() === pbq.items.map((i) => i.id).join()) s = shuffle(s);
    return s;
  });
  const locked = grade !== null;
  const textOf = (id: string) => pbq.items.find((i) => i.id === id)?.text ?? '';

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    setOrder((o) => {
      const n = o.slice();
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  };

  const submit = () => {
    const parts: Part[] = order.map((id, i) => {
      const correctId = pbq.items[i].id;
      return {
        label: `Position ${i + 1}: ${textOf(id)}`,
        your: textOf(id),
        correct: textOf(correctId),
        ok: id === correctId,
      };
    });
    const correct = parts.filter((p) => p.ok).length;
    setGrade({ total: parts.length, correct, parts, insight: orderInsight(pbq, correct) });
  };

  return (
    <>
      <ol className="order-list">
        {order.map((id, i) => {
          const state = locked ? (pbq.items[i].id === id ? ' ok' : ' bad') : '';
          return (
            <li className={`order-item${state}`} key={id}>
              <span className="order-num">{i + 1}</span>
              <span className="order-text">{textOf(id)}</span>
              {!locked && (
                <span className="order-moves">
                  <button className="btn small" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                    ↑
                  </button>
                  <button className="btn small" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label="Move down">
                    ↓
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!locked && <SubmitBar onSubmit={submit} disabled={false} />}
    </>
  );
}

// ---------- Recall (type the answer) ----------
function RecallBody({ pbq, grade, setGrade }: { pbq: RecallPbq; grade: Grade | null; setGrade: (g: Grade) => void }) {
  const [ans, setAns] = useState<Record<string, string>>({});
  const locked = grade !== null;
  const isOk = (p: RecallPbq['prompts'][number], your: string) =>
    !!your.trim() && p.accept.some((a) => normAns(a) === normAns(your));

  const submit = () => {
    const parts: Part[] = pbq.prompts.map((p) => {
      const your = ans[p.id] ?? '';
      return { label: p.text, your: your || '(blank)', correct: p.accept[0], ok: isOk(p, your), why: p.why };
    });
    const correct = parts.filter((p) => p.ok).length;
    setGrade({ total: parts.length, correct, parts, insight: recallInsight(parts) });
  };

  return (
    <>
      <div className="match-rows">
        {pbq.prompts.map((p) => {
          const v = ans[p.id] ?? '';
          const state = locked ? (isOk(p, v) ? ' ok' : ' bad') : '';
          return (
            <div className={`match-row${state}`} key={p.id}>
              <span className="match-prompt">{p.text}</span>
              <input
                className="recall-input"
                value={v}
                disabled={locked}
                placeholder="type from memory"
                spellCheck={false}
                autoComplete="off"
                onChange={(e) => setAns((a) => ({ ...a, [p.id]: e.target.value }))}
              />
            </div>
          );
        })}
      </div>
      {!locked && <SubmitBar onSubmit={submit} disabled={pbq.prompts.some((p) => !(ans[p.id] ?? '').trim())} />}
    </>
  );
}

// ---------- Teach-back (say it out loud / write it) ----------
function TeachbackBody({ pbq, grade, setGrade }: { pbq: TeachbackPbq; grade: Grade | null; setGrade: (g: Grade) => void }) {
  const [text, setText] = useState('');
  const locked = grade !== null;

  const submit = () => {
    const t = text.toLowerCase();
    const parts: Part[] = pbq.points.map((pt) => {
      const hit = pt.keywords.some((k) => t.includes(k.toLowerCase()));
      return { label: pt.text, your: hit ? 'covered' : 'not mentioned', correct: pt.keywords[0], ok: hit };
    });
    const correct = parts.filter((p) => p.ok).length;
    setGrade({ total: parts.length, correct, parts, insight: teachbackInsight(correct, parts.length) });
  };

  return (
    <>
      <textarea
        className="teachback-input"
        value={text}
        disabled={locked}
        rows={6}
        placeholder="Explain it in your own words, like you are teaching someone with no notes. Type what you would say out loud."
        onChange={(e) => setText(e.target.value)}
      />
      {!locked && <SubmitBar onSubmit={submit} disabled={text.trim().length < 20} />}
      {locked && (
        <div className="teachback-model">
          <span className="tb-model-label">Model answer</span>
          <p>{pbq.model}</p>
          <p className="tb-selfcheck">
            Be honest: could you have said that out loud with no notes? If you stalled, that is the gap to close.
          </p>
        </div>
      )}
    </>
  );
}

function SubmitBar({ onSubmit, disabled }: { onSubmit: () => void; disabled: boolean }) {
  return (
    <div className="pbq-submit">
      <button className="big-btn" onClick={onSubmit} disabled={disabled}>
        Submit &amp; grade →
      </button>
      {disabled && <span className="pbq-submit-hint">Answer every part to submit.</span>}
    </div>
  );
}

function Results({ grade, pbq, onResource, onRetry, onGenerate, genBusy, genErr }: { grade: Grade; pbq: Pbq; onResource: (c: string) => void; onRetry: () => void; onGenerate: () => void; genBusy: boolean; genErr: string }) {
  const pct = Math.round((grade.correct / grade.total) * 100);
  const perfect = grade.correct === grade.total;
  // The AI "generate similar" path only knows the original four kinds.
  const canGenerate = pbq.kind === 'match' || pbq.kind === 'categorize' || pbq.kind === 'order';
  const topics = (pbq.topics ?? []).map((id) => topicById(id)).filter((t): t is NonNullable<typeof t> => !!t);
  return (
    <div className="pbq-results">
      <div className={perfect ? 'pbq-score perfect' : 'pbq-score'}>
        <span className="pbq-score-num">
          {grade.correct}/{grade.total}
        </span>
        <span className="pbq-score-pct">{pct}%</span>
        <span className="pbq-score-tag">{perfect ? 'Perfect, exam-ready on this one' : 'Graded'}</span>
      </div>

      <div className="pbq-insight">
        <span className="pbq-insight-tag">Insight</span>
        <p>{grade.insight}</p>
      </div>

      <div className="pbq-breakdown">
        {grade.parts.map((p, i) => (
          <div className={p.ok ? 'pbq-part ok' : 'pbq-part bad'} key={i}>
            <div className="pbq-part-head">
              <span className="pbq-part-mark">{p.ok ? '✓' : '✗'}</span>
              <span className="pbq-part-label">{p.label}</span>
            </div>
            {!p.ok && (
              <div className="pbq-part-detail">
                <span>
                  You: <b className="bad-text">{p.your}</b> · Correct: <b className="ok-text">{p.correct}</b>
                </span>
                {p.why && <span className="pbq-why">{p.why}</span>}
              </div>
            )}
          </div>
        ))}
      </div>

      {topics.length > 0 && (
        <div className="pbq-resources">
          <span className="pbq-res-label">Read the topic, then watch the lecture</span>
          <div className="chip-row">
            {topics.map((t) => (
              <button key={t.id} className="big-btn ghost" onClick={() => onResource(t.id)}>
                {t.name} →
              </button>
            ))}
          </div>
        </div>
      )}


      <div className="pbq-result-actions">
        <button className="big-btn" onClick={onRetry}>
          Try again
        </button>
        {canGenerate && (
          <button className="big-btn ghost" onClick={onGenerate} disabled={genBusy}>
            {genBusy ? 'Writing a PBQ…' : 'Generate a similar PBQ'}
          </button>
        )}
      </div>
      {canGenerate && genErr && <p className="gen-err">{genErr}</p>}
    </div>
  );
}

// ---------- generated insights (deterministic, from the submission) ----------

function missedLabels(parts: Part[]): string[] {
  return parts.filter((p) => !p.ok).map((p) => p.label);
}

function recallInsight(parts: Part[]): string {
  const missed = parts.filter((p) => !p.ok).length;
  if (missed === 0)
    return 'You produced every answer from memory. That is the recall the exam demands, not just recognition. This is the drill that actually moves the needle.';
  return `You produced ${parts.length - missed} of ${parts.length} cold. The ones you blanked on are exactly what to hammer until they are automatic. Recognition is not recall: come back and type them again with no hints.`;
}

function teachbackInsight(correct: number, total: number): string {
  if (correct === total)
    return `You hit all ${total} key points. Now read the model answer: if you can say yours out loud just as smoothly with no notes, you own this concept.`;
  return `You covered ${correct} of ${total} key points. Read the model answer, find what you skipped, then look away and say the whole thing out loud again. The stall is the gap.`;
}

function matchInsight(pbq: MatchPbq, parts: Part[]): string {
  const miss = missedLabels(parts);
  if (miss.length === 0)
    return 'Every one mapped correctly. Reading evidence and naming what you are looking at is the actual job, not just the exam.';
  const head = `You matched ${parts.length - miss.length} of ${parts.length}. Misses: ${miss.join(', ')}.`;
  if (pbq.id === 'pbq-attack-id')
    return `${head} Go back to the log shape rather than the attack name. One password across many accounts is spraying; real leaked pairs replayed is stuffing. The evidence tells you which.`;
  return `${head} Read what the evidence proves, not what it sounds like.`;
}

function categorizeInsight(pbq: CategorizePbq, parts: Part[]): string {
  const miss = missedLabels(parts);
  if (miss.length === 0) return 'Sorted every item correctly. You can tell these apart under pressure, which is the part that counts.';
  const head = `You placed ${parts.length - miss.length} of ${parts.length} correctly. Re-check: ${miss.join(', ')}.`;
  if (pbq.id === 'pbq-control-sort')
    return `${head} Ask what the control DOES, not what it is made of. Blocks it: preventive. Discourages it: deterrent. Finds it: detective. Fixes it: corrective. Stands in for a control you cannot deploy: compensating.`;
  if (pbq.id === 'pbq-shared-resp')
    return `${head} Your data and your access are yours in every model. Physical and hypervisor are always the provider. Everything in between moves with the service model.`;
  return head;
}

function orderInsight(pbq: OrderPbq, correct: number): string {
  const total = pbq.items.length;
  if (correct === total) {
    if (pbq.id === 'pbq-ir-order')
      return 'Perfect. The two that catch people: preparation happens before anything goes wrong, and containment always comes before eradication.';
    if (pbq.id === 'pbq-volatility')
      return 'Perfect. Memory before disk, always. Pull the plug first and everything above disk is gone for good.';
    return 'Perfect order.';
  }
  if (pbq.id === 'pbq-ir-order')
    return `${correct} of ${total} in place. Lock the bookends: preparation is first and happens before any incident, lessons learned is last. In the middle, stop the bleeding (containment) before you remove the cause (eradication).`;
  if (pbq.id === 'pbq-volatility')
    return `${correct} of ${total} in place. Run it from most fleeting to most durable: registers and cache, RAM, temp and swap, disk, remote logs, then archives.`;
  return `${correct} of ${total} in place.`;
}
