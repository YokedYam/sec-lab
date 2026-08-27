import type { ReactElement } from 'react';
import { DOMAINS, EXAM } from '../study';
import { OBJECTIVES } from '../objectives';
import { ALL_QUIZ } from '../quizData';
import { EXAM_BANK } from '../examData';
import { PBQS } from '../pbqData';
import { CONFUSION_SETS } from '../confusionData';
import { CONTROLS } from '../controlsData';
import { PROTOCOL_PAIRS } from '../protocolDrillData';
import { LECTURES } from '../lectureResources';
import { TryIt } from './TryIt';

// The front door.
//
// Counts are computed from the data, never typed in, so the page cannot claim
// more than the build actually contains.

const cues = CONFUSION_SETS.reduce((n, s) => n + s.cues.length, 0);
const questions = ALL_QUIZ.length + EXAM_BANK.length;
const lectures = Object.keys(LECTURES).length;

export type LandingTarget = 'drills' | 'quiz' | 'cards' | 'match' | 'pbq' | 'exam';

// Each drill gets a glyph rather than another paragraph. Hand-drawn SVG so they
// sit on the brand palette and stay crisp at any size.
const DRILLS: {
  id: string;
  title: string;
  copy: string;
  meta: string;
  icon: ReactElement;
}[] = [
  {
    id: 'confusion',
    title: 'Confusion Pairs',
    copy: 'The exam picks its wrong answers from a short list of lookalikes. This drills the cue that separates them.',
    meta: `${CONFUSION_SETS.length} pairs · ${cues} scenarios`,
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden>
        <circle cx="18" cy="24" r="12" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="30" cy="24" r="12" stroke="currentColor" strokeWidth="2.5" opacity=".45" />
        <path d="M24 15v18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
      </svg>
    ),
  },
  {
    id: 'controls',
    title: 'The Control Grid',
    copy: 'Four categories crossed with six functions. Both axes, every time, no partial credit.',
    meta: `${CONTROLS.length} controls · Objective 1.1`,
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden>
        <rect x="7" y="7" width="15" height="15" rx="3" stroke="currentColor" strokeWidth="2.5" />
        <rect x="26" y="7" width="15" height="15" rx="3" stroke="currentColor" strokeWidth="2.5" opacity=".45" />
        <rect x="7" y="26" width="15" height="15" rx="3" stroke="currentColor" strokeWidth="2.5" opacity=".45" />
        <rect x="26" y="26" width="15" height="15" rx="3" fill="currentColor" opacity=".9" />
      </svg>
    ),
  },
  {
    id: 'protocols',
    title: 'Secure Protocol Swaps',
    copy: 'Type the replacement and its port from memory. Nothing to recognize from a list.',
    meta: `${PROTOCOL_PAIRS.length} pairs · Objective 4.5`,
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden>
        <path d="M8 17h24l-6-6M40 31H16l6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="38" cy="17" r="4" stroke="currentColor" strokeWidth="2.5" opacity=".6" />
        <circle cx="10" cy="31" r="4" stroke="currentColor" strokeWidth="2.5" opacity=".6" />
      </svg>
    ),
  },
  {
    id: 'risk',
    title: 'Risk Math',
    copy: 'SLE, ARO and ALE with fresh numbers every round, so only the formula helps you.',
    meta: 'Endless · Objective 5.2',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden>
        <rect x="9" y="7" width="30" height="34" rx="4" stroke="currentColor" strokeWidth="2.5" />
        <path d="M16 17h16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M16 25h6M16 32h6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity=".5" />
        <path d="M28 25v8M24 29h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
];

const PROMISES: { icon: ReactElement; title: string; copy: string }[] = [
  {
    title: 'Nothing is stored',
    copy: 'No account, no server. It grades in your browser, so progress stays in this browser only.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 2l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V5z" stroke="currentColor" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: 'Written from the objectives',
    copy: `Not scraped from a real exam. A test fails the build if any of the ${OBJECTIVES.length} objectives has nothing behind it.`,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 3h11l4 4v14H5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M8 13l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Not a score predictor',
    copy: `The real exam scores ${EXAM.scaledPass}/${EXAM.scaledMax} on a scale, not a percentage. Use this to find weak domains.`,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path d="M12 7v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Every miss teaches',
    copy: 'Get it wrong and you get the trap it was fishing for, plus the lecture that covers it.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 3a6 6 0 00-3 11v3h6v-3a6 6 0 00-3-11z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M10 21h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

export function Landing({ onGo }: { onGo: (target: LandingTarget, tail?: string) => void }) {
  return (
    <div className="study study-home landing">
      {/* ---------- hero: pitch on the left, a real question on the right ---------- */}
      <header className="lp-hero">
        <div className="lp-hero-copy">
          <span className="lp-kicker">Free · No account · CompTIA {EXAM.code}</span>
          <h1>
            Security+ <span className="lp-hero-accent">Study Tool</span>
          </h1>
          <p className="lp-lead">
            Security+ does not test whether you read the material. It tests whether you can pick the
            right term out of four that all sound correct, with a clock running.
          </p>
          <p className="lp-lead lp-lead-strong">This drills that, and nothing else.</p>
          <div className="lp-cta">
            <button className="btn accent big" onClick={() => onGo('drills', 'confusion')}>
              Start drilling
            </button>
            <button className="btn big" onClick={() => onGo('quiz')}>
              Learn the vocab first
            </button>
          </div>
          <ul className="lp-stats">
            <li>
              <strong>{questions}</strong>
              <span>questions</span>
            </li>
            <li>
              <strong>
                {OBJECTIVES.length}/{OBJECTIVES.length}
              </strong>
              <span>objectives</span>
            </li>
            <li>
              <strong>{lectures}</strong>
              <span>lecture links</span>
            </li>
            <li>
              <strong>{PBQS.length}</strong>
              <span>PBQs</span>
            </li>
          </ul>
        </div>

        <TryIt onOpen={() => onGo('drills', 'confusion')} />
      </header>

      {/* ---------- the four drills ---------- */}
      <section className="lp-section">
        <h2 className="lp-h2">Four things you know cold, or you do not</h2>
        <div className="lp-drills">
          {DRILLS.map((d) => (
            <button key={d.id} className="lp-drill" onClick={() => onGo('drills', d.id)}>
              <span className="lp-drill-icon">{d.icon}</span>
              <h3>{d.title}</h3>
              <p>{d.copy}</p>
              <span className="lp-drill-meta">{d.meta}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ---------- where the marks are ---------- */}
      <section className="lp-section">
        <h2 className="lp-h2">Where the marks actually are</h2>
        <p className="lp-sub">
          Operations alone is more than a quarter of the exam. With Threats it is half.
        </p>
        <div className="domain-bars">
          {DOMAINS.map((d) => (
            <div key={d.id} className="domain-bar">
              <div className="domain-bar-head">
                <span className="domain-tag" style={{ background: d.color }}>
                  {d.id}
                </span>
                <span className="domain-bar-name">{d.name}</span>
                <span className="domain-bar-weight">{d.weight}%</span>
              </div>
              <div className="domain-bar-track">
                <div
                  className="domain-bar-fill"
                  style={{ width: `${(d.weight / 30) * 100}%`, background: d.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- promises ---------- */}
      <section className="lp-section">
        <h2 className="lp-h2">What you are getting</h2>
        <div className="lp-promises">
          {PROMISES.map((p) => (
            <article key={p.title} className="lp-promise">
              <span className="lp-promise-icon">{p.icon}</span>
              <div>
                <h3>{p.title}</h3>
                <p>{p.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- the rest of it ---------- */}
      <section className="lp-section">
        <h2 className="lp-h2">Also in here</h2>
        <div className="lp-more">
          <button onClick={() => onGo('quiz')}>
            <strong>Quiz</strong>
            <span>Vocab, then scenarios. Acronym help on hover in easy mode.</span>
          </button>
          <button onClick={() => onGo('pbq')}>
            <strong>PBQs</strong>
            <span>Name the attack, sort the controls, order the response.</span>
          </button>
          <button onClick={() => onGo('cards')}>
            <strong>Flashcards</strong>
            <span>High-yield facts, one prompt at a time.</span>
          </button>
          <button onClick={() => onGo('match')}>
            <strong>Match</strong>
            <span>Timed tile matching. Good for ports and attack tells.</span>
          </button>
          <button onClick={() => onGo('exam')}>
            <strong>Exam Sim</strong>
            <span>{EXAM.minutes} minutes, no going back, scored by domain.</span>
          </button>
        </div>
      </section>

      {/* ---------- story ---------- */}
      <section className="lp-section lp-story">
        <h2 className="lp-h2">Why this exists</h2>
        <p>
          I built a version of this for Network+, then sat the exam and aced the multiple choice
          while missing every single performance-based question. The flashcards had done their job.
          The simulations were the part I had never practised.
        </p>
        <p>
          So this one is built the other way around. Drills first, PBQs treated as the main event.
          Confusion Pairs exists because when I went back through my own study logs, almost every
          question I got wrong was the same handful of lookalike terms. Not one was a concept I had
          never heard of.
        </p>
        <p className="lp-credit">
          Lecture links go to{' '}
          <a href="https://www.professormesser.com/" target="_blank" rel="noopener noreferrer">
            Professor Messer
          </a>
          , whose Security+ course is free and is why a lot of people pass this. He is not affiliated
          with this tool. Neither is CompTIA.
        </p>
      </section>
    </div>
  );
}
