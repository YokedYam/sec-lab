import { useState } from 'react';
import { CONFUSION_SETS, confusionById } from '../confusionData';

// A real, playable Confusion Pairs question sitting on the landing page.
//
// A screenshot would show what the tool looks like. This lets someone find out
// in about eight seconds whether they actually know the difference between NAC
// and DLP, which is a much better argument for the tool than any copy.
//
// Deliberately the NAC/DLP pair: it is the one people most reliably get wrong,
// so the demo lands.

const SET_ID = 'nac-dlp';
const CUE_ID = 'nac-dlp-1';

// The real total across every set, not a made-up multiple of this one set.
const TOTAL_CUES = CONFUSION_SETS.reduce((n, s) => n + s.cues.length, 0);

export function TryIt({ onOpen }: { onOpen: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const set = confusionById(SET_ID);
  const cue = set?.cues.find((c) => c.id === CUE_ID);
  if (!set || !cue) return null;

  const right = picked === cue.term;
  const correct = set.terms.find((t) => t.id === cue.term);

  return (
    <div className="tryit" aria-label="Try a question">
      <div className="tryit-head">
        <span className="tryit-tag">Try one</span>
        <span className="tryit-meta">Confusion Pairs · Objective 3.3</span>
      </div>

      <p className="tryit-cue">{cue.text}</p>

      <div className="tryit-choices">
        {set.terms.map((t) => {
          const state =
            picked === null ? '' : t.id === cue.term ? ' correct' : t.id === picked ? ' wrong' : ' dim';
          return (
            <button
              key={t.id}
              className={`tryit-choice${state}`}
              onClick={() => setPicked(t.id)}
              disabled={picked !== null}
            >
              <strong>{t.name}</strong>
              <span>{t.full}</span>
            </button>
          );
        })}
      </div>

      {picked === null ? (
        <p className="tryit-nudge">Pick one. No score, nothing saved.</p>
      ) : (
        <div className={right ? 'tryit-result ok' : 'tryit-result bad'}>
          <strong>{right ? 'Right.' : `Not quite. It is ${correct?.name}.`}</strong>
          <p>{cue.why}</p>
          <p className="tryit-tell">
            <span>The tell</span>
            {set.tell}
          </p>
          <button className="btn accent" onClick={onOpen}>
            Do {TOTAL_CUES - 1} more like this →
          </button>
        </div>
      )}
    </div>
  );
}
