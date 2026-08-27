import { useCallback, useState } from 'react';
import { CATEGORIES, CONTROLS, FUNCTIONS } from '../controlsData';
import type { ControlCategory, ControlFunction, ControlItem } from '../controlsData';
import { shuffle } from '../shuffle';

// Objective 1.1, the 4x6 grid.
//
// The reason people get these wrong is that they learn one axis. They can tell
// you a firewall is preventive but stall on whether it is technical. So this
// drill demands BOTH answers on the same control before it grades anything.

export function ControlGridDrill({ onResource }: { onResource: (topic: string) => void }) {
  const [queue, setQueue] = useState<ControlItem[] | null>(null);
  const [pos, setPos] = useState(0);
  const [cat, setCat] = useState<ControlCategory | null>(null);
  const [fn, setFn] = useState<ControlFunction | null>(null);
  const [graded, setGraded] = useState(false);
  const [bothRight, setBothRight] = useState(0);
  const [misses, setMisses] = useState<ControlItem[]>([]);

  const start = useCallback(() => {
    setQueue(shuffle(CONTROLS));
    setPos(0);
    setCat(null);
    setFn(null);
    setGraded(false);
    setBothRight(0);
    setMisses([]);
  }, []);

  const item = queue?.[pos];

  const grade = () => {
    if (!item || !cat || !fn) return;
    setGraded(true);
    if (cat === item.category && fn === item.function) {
      setBothRight((n) => n + 1);
    } else {
      setMisses((m) => [...m, item]);
    }
  };

  const next = () => {
    setCat(null);
    setFn(null);
    setGraded(false);
    setPos((p) => p + 1);
  };

  if (!queue) {
    return (
      <div className="study study-drill">
        <div className="study-intro">
          <h1>The Control Grid</h1>
          <p className="study-lead">
            Objective 1.1 is four categories crossed with six functions, and the exam asks for one
            axis or the other without warning you which. Most people learn one and guess the other.
          </p>
          <p className="study-lead">
            This drill makes you place both on every control. You do not score the item unless you
            get both right.
          </p>
        </div>

        <div className="grid-legend">
          <div>
            <h3>Category: what it is made of</h3>
            <ul>
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <strong>{c.name}</strong> {c.tell}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Function: what it does</h3>
            <ul>
              {FUNCTIONS.map((f) => (
                <li key={f.id}>
                  <strong>{f.name}</strong> {f.tell}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <button className="btn accent big" onClick={start}>
          Start, {CONTROLS.length} controls
        </button>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="study study-drill">
        <div className="drill-result">
          <h1>
            {bothRight} <span className="of">of</span> {queue.length}
          </h1>
          <p className="drill-result-sub">Scored only where both axes were right.</p>
          {misses.length > 0 && (
            <ul className="drill-misses">
              {misses.map((m) => (
                <li key={m.id}>
                  <div className="drill-miss-head">
                    <strong>{m.text}</strong>
                  </div>
                  <p>
                    <span className="pill cat">{m.category}</span>
                    <span className="pill fn">{m.function}</span>
                  </p>
                  <p className="drill-tell">{m.trap ?? m.why}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="drill-actions">
            <button className="btn accent" onClick={start}>
              Run it again
            </button>
            <button className="btn small" onClick={() => onResource('control-types')}>
              Review the topic
            </button>
          </div>
        </div>
      </div>
    );
  }

  const catRight = graded && cat === item.category;
  const fnRight = graded && fn === item.function;

  const cellClass = (selected: boolean, correct: boolean) => {
    if (!graded) return selected ? 'grid-opt active' : 'grid-opt';
    if (correct) return 'grid-opt correct';
    if (selected) return 'grid-opt wrong';
    return 'grid-opt dim';
  };

  return (
    <div className="study study-drill">
      <div className="drill-bar">
        <span className="drill-progress">
          {pos + 1} / {queue.length}
        </span>
        <div className="drill-track">
          <div
            className="drill-track-fill"
            style={{ width: `${((pos + (graded ? 1 : 0)) / queue.length) * 100}%` }}
          />
        </div>
        <span className="drill-score">{bothRight} clean</span>
      </div>

      <div className="drill-card">
        <p className="drill-cue">{item.text}</p>

        <div className="grid-axis">
          <h3>Category</h3>
          <div className="grid-opts">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className={cellClass(cat === c.id, c.id === item.category)}
                onClick={() => !graded && setCat(c.id)}
                disabled={graded}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-axis">
          <h3>Function</h3>
          <div className="grid-opts">
            {FUNCTIONS.map((f) => (
              <button
                key={f.id}
                className={cellClass(fn === f.id, f.id === item.function)}
                onClick={() => !graded && setFn(f.id)}
                disabled={graded}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {!graded ? (
          <button className="btn accent" onClick={grade} disabled={!cat || !fn}>
            {!cat || !fn ? 'Pick both' : 'Check'}
          </button>
        ) : (
          <div className={catRight && fnRight ? 'drill-feedback ok' : 'drill-feedback bad'}>
            <p className="drill-verdict">
              {catRight && fnRight
                ? 'Both right.'
                : `${CATEGORIES.find((c) => c.id === item.category)?.name} and ${
                    FUNCTIONS.find((f) => f.id === item.function)?.name
                  }.`}
            </p>
            <p>{item.why}</p>
            {item.trap && (
              <p className="drill-tell">
                <strong>Watch for:</strong> {item.trap}
              </p>
            )}
            <button className="btn accent" onClick={next} autoFocus>
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
