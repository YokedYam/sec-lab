import { useCallback, useMemo, useState } from 'react';
import { CONFUSION_SETS } from '../confusionData';
import type { ConfusionSet } from '../confusionData';
import { domainShort } from '../study';
import { shuffle } from '../shuffle';

// The Confusion Pairs drill.
//
// You do not get told which pair you are looking at until you answer. You get a
// scenario cue and every term from that set as buttons, and you pick. That is
// the same shape as the exam question, minus the padding.
//
// Two modes: one set at a time to learn a pair, or Mixed, which pulls cues from
// every set so you cannot coast on knowing which pair is on screen.

interface Round {
  set: ConfusionSet;
  cueId: string;
}

const buildRounds = (sets: ConfusionSet[]): Round[] =>
  shuffle(sets.flatMap((set) => set.cues.map((cue) => ({ set, cueId: cue.id }))));

export function ConfusionDrill({ onResource }: { onResource: (topic: string) => void }) {
  const [setId, setSetId] = useState<string>('mixed');
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [wrongSets, setWrongSets] = useState<Record<string, number>>({});

  const pool = useMemo(
    () => (setId === 'mixed' ? CONFUSION_SETS : CONFUSION_SETS.filter((s) => s.id === setId)),
    [setId]
  );

  const start = useCallback(() => {
    setRounds(buildRounds(pool));
    setPos(0);
    setPicked(null);
    setRight(0);
    setWrongSets({});
  }, [pool]);

  const round = rounds?.[pos];
  const cue = round?.set.cues.find((c) => c.id === round.cueId);

  const choose = (termId: string) => {
    if (picked !== null || !round || !cue) return;
    setPicked(termId);
    if (termId === cue.term) {
      setRight((n) => n + 1);
    } else {
      setWrongSets((m) => ({ ...m, [round.set.id]: (m[round.set.id] ?? 0) + 1 }));
    }
  };

  const next = () => {
    setPicked(null);
    setPos((p) => p + 1);
  };

  // ---- setup screen ----
  if (!rounds) {
    return (
      <div className="study study-drill">
        <div className="study-intro">
          <h1>Confusion Pairs</h1>
          <p className="study-lead">
            Security+ almost never asks "what is X". It asks you to pick X over a neighbour that
            sounds nearly identical, and the neighbour is always one of the same twenty or so pairs.
            NAC or DLP. RTO or RPO. Spraying or stuffing.
          </p>
          <p className="study-lead">
            So this drill does not test definitions. You get one scenario cue and the terms it could
            point at, and you choose. Answer, then read the tell that separates them.
          </p>
        </div>

        <div className="drill-setup">
          <h2>Pick a pair, or take the mixed pool</h2>
          <div className="pair-chips">
            <button
              className={setId === 'mixed' ? 'pair-chip active' : 'pair-chip'}
              onClick={() => setSetId('mixed')}
            >
              Mixed
              <span className="pair-chip-count">
                {CONFUSION_SETS.reduce((n, s) => n + s.cues.length, 0)}
              </span>
            </button>
            {CONFUSION_SETS.map((s) => (
              <button
                key={s.id}
                className={setId === s.id ? 'pair-chip active' : 'pair-chip'}
                onClick={() => setSetId(s.id)}
              >
                {s.title}
                <span className="pair-chip-count">{domainShort(s.domain)}</span>
              </button>
            ))}
          </div>
          <p className="drill-hint">
            Mixed is the harder one and the one worth doing. When the pair is named on screen you
            already have half the answer, which the exam will not give you.
          </p>
          <button className="btn accent big" onClick={start}>
            Start
          </button>
        </div>
      </div>
    );
  }

  // ---- results screen ----
  if (!round || !cue) {
    const total = rounds.length;
    const missedIds = Object.keys(wrongSets).sort((a, b) => wrongSets[b] - wrongSets[a]);
    return (
      <div className="study study-drill">
        <div className="drill-result">
          <h1>
            {right} <span className="of">of</span> {total}
          </h1>
          <p className="drill-result-sub">
            {right === total
              ? 'Clean run. Try Mixed if you have not yet.'
              : 'The pairs below are the ones to run again.'}
          </p>

          {missedIds.length > 0 && (
            <ul className="drill-misses">
              {missedIds.map((id) => {
                const s = CONFUSION_SETS.find((x) => x.id === id);
                if (!s) return null;
                return (
                  <li key={id}>
                    <div className="drill-miss-head">
                      <strong>{s.title}</strong>
                      <span className="drill-miss-count">
                        {wrongSets[id]} missed
                      </span>
                    </div>
                    <p className="drill-tell">{s.tell}</p>
                    <button className="btn small" onClick={() => onResource(s.topic)}>
                      Review the topic
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="drill-actions">
            <button className="btn accent" onClick={start}>
              Run it again
            </button>
            <button className="btn" onClick={() => setRounds(null)}>
              Pick a different pair
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---- question screen ----
  const isRight = picked === cue.term;
  const correctTerm = round.set.terms.find((t) => t.id === cue.term);

  return (
    <div className="study study-drill">
      <div className="drill-bar">
        <span className="drill-progress">
          {pos + 1} / {rounds.length}
        </span>
        <div className="drill-track">
          <div
            className="drill-track-fill"
            style={{ width: `${((pos + (picked ? 1 : 0)) / rounds.length) * 100}%` }}
          />
        </div>
        <span className="drill-score">{right} right</span>
      </div>

      <div className="drill-card">
        <p className="drill-cue">{cue.text}</p>

        <div className="drill-choices">
          {round.set.terms.map((t) => {
            const state =
              picked === null
                ? ''
                : t.id === cue.term
                  ? ' correct'
                  : t.id === picked
                    ? ' wrong'
                    : ' dim';
            return (
              <button
                key={t.id}
                className={`drill-choice${state}`}
                onClick={() => choose(t.id)}
                disabled={picked !== null}
              >
                <span className="drill-choice-name">{t.name}</span>
                {t.full && <span className="drill-choice-full">{t.full}</span>}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className={isRight ? 'drill-feedback ok' : 'drill-feedback bad'}>
            <p className="drill-verdict">
              {isRight ? 'Right.' : `Not quite. It is ${correctTerm?.name}.`}
            </p>
            <p>{cue.why}</p>
            <p className="drill-tell">
              <strong>The tell:</strong> {round.set.tell}
            </p>
            <div className="drill-actions">
              <button className="btn accent" onClick={next} autoFocus>
                Next
              </button>
              <button className="btn small" onClick={() => onResource(round.set.topic)}>
                Review the topic
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
