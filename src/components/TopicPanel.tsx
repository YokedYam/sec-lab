import { useEffect } from 'react';
import type { TopicId } from '../study';
import { domainName } from '../study';
import { topicById } from '../topics';
import { lecturesForTopic } from '../lectureResources';

// The drawer that opens when you miss something. Definition, the trap the exam
// is actually fishing for, and the lectures that cover that objective.
export function TopicPanel({ topic, onClose }: { topic: TopicId; onClose: () => void }) {
  const t = topicById(topic);
  const lectures = lecturesForTopic(topic);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!t) return null;

  return (
    <div className="topic-scrim" onClick={onClose}>
      <aside
        className="topic-panel"
        role="dialog"
        aria-label={t.name}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="topic-head">
          <div>
            <span className="topic-obj">Objective {t.objective}</span>
            <h2>{t.name}</h2>
            <p className="topic-domain">{domainName(t.domain)}</p>
          </div>
          <button className="btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <section className="topic-body">
          <h3>In one line</h3>
          <p>{t.oneLine}</p>

          <h3>What the exam is fishing for</h3>
          <p className="topic-trap">{t.trap}</p>

          {lectures.length > 0 && (
            <>
              <h3>Watch it explained</h3>
              <ul className="topic-lectures">
                {lectures.map((l) => (
                  <li key={l.id}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer">
                      <span className="topic-lecture-obj">{l.section}</span>
                      {l.title}
                      <span className="topic-lecture-go" aria-hidden>
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="topic-credit">
                Free lectures by Professor Messer. He is the reason a lot of people pass this exam.
              </p>
            </>
          )}
        </section>
      </aside>
    </div>
  );
}
