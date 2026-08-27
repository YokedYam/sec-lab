import { DOMAINS, EXAM } from '../study';
import { OBJECTIVES } from '../objectives';
import { ALL_QUIZ, EASY_QUIZ, MEDIUM_QUIZ } from '../quizData';
import { EXAM_BANK } from '../examData';
import { FLASHCARDS } from '../flashcardData';
import { PBQS } from '../pbqData';
import { CONFUSION_SETS } from '../confusionData';
import { CONTROLS } from '../controlsData';
import { PROTOCOL_PAIRS } from '../protocolDrillData';
import { LECTURES } from '../lectureResources';

// The front door.
//
// Counts on this page are computed from the data, never typed in. If the banks
// grow the page updates itself, and it can never claim more than the build
// actually contains.

const cueCount = CONFUSION_SETS.reduce((n, s) => n + s.cues.length, 0);
const questionCount = ALL_QUIZ.length + EXAM_BANK.length;
const lectureCount = Object.keys(LECTURES).length;

export type LandingTarget = 'drills' | 'quiz' | 'cards' | 'match' | 'pbq' | 'exam';

const PATHS: {
  step: string;
  target: LandingTarget;
  tail?: string;
  title: string;
  copy: string;
  meta: string;
}[] = [
  {
    step: '01',
    target: 'drills',
    tail: 'confusion',
    title: 'Start with Confusion Pairs',
    copy: 'Ten minutes here tells you more than an hour of reading. You get a scenario and pick which of the lookalike terms it points at. Mixed mode does not tell you which pair you are even looking at, which is how the real exam works.',
    meta: `${CONFUSION_SETS.length} pairs, ${cueCount} scenarios`,
  },
  {
    step: '02',
    target: 'quiz',
    title: 'Then the quiz, easy mode first',
    copy: 'Easy mode is pure vocabulary. Get the words solid before any scenario dressing goes on top, because a scenario question about a term you cannot define is just a guess. Medium mode is where the scenarios start.',
    meta: `${EASY_QUIZ.length} vocab, ${MEDIUM_QUIZ.length} scenario`,
  },
  {
    step: '03',
    target: 'drills',
    title: 'Drill the things you have to produce cold',
    copy: 'The 1.1 control grid, the secure protocol swaps, and the risk math. These are the ones you either know instantly or lose marks on, and all three are short enough to run in a coffee break.',
    meta: `${CONTROLS.length} controls, ${PROTOCOL_PAIRS.length} protocol pairs`,
  },
  {
    step: '04',
    target: 'pbq',
    title: 'Practise the PBQs before you need them',
    copy: 'Performance-based questions come first on the real exam, they are worth more than a multiple choice item, and they eat your clock. Name the attack from evidence, sort controls, order the response, type protocols from memory.',
    meta: `${PBQS.length} graded PBQs`,
  },
  {
    step: '05',
    target: 'exam',
    title: 'Sit the simulation when you are close',
    copy: `Timed, no going back, and drawn to the real domain weighting so it is not accidentally 40 percent of your favourite topic. Scored by domain, so you find out which one is dragging you down.`,
    meta: `${EXAM_BANK.length} in the bank`,
  },
];

const FACTS: { label: string; value: string; note: string }[] = [
  { label: 'Exam', value: EXAM.code, note: 'The current version. SY0-801 is expected late 2026.' },
  { label: 'Questions', value: `up to ${EXAM.questions}`, note: 'Multiple choice plus performance-based.' },
  { label: 'Time', value: `${EXAM.minutes} min`, note: 'Roughly a minute per question, and PBQs eat more.' },
  { label: 'Passing score', value: `${EXAM.scaledPass}/${EXAM.scaledMax}`, note: 'A scaled score, not a percentage. It cannot be converted from one.' },
];

export function Landing({ onGo }: { onGo: (target: LandingTarget, tail?: string) => void }) {
  return (
    <div className="study study-home landing">
      {/* ---------- hero ---------- */}
      <header className="lp-hero">
        <span className="lp-kicker">Free, no account, nothing stored on a server</span>
        <h1>
          Security+ <span className="lp-hero-accent">Study Tool</span>
        </h1>
        <p className="lp-lead">
          CompTIA Security+ does not really test whether you read the material. It tests whether
          you can pick the right term out of four that all sound correct, with a clock running.
          That is a different skill, so this is built to drill that specific skill rather than to
          be another textbook.
        </p>
        <div className="lp-cta">
          <button className="btn accent big" onClick={() => onGo('drills', 'confusion')}>
            Start with Confusion Pairs
          </button>
          <button className="btn big" onClick={() => onGo('quiz')}>
            Or warm up on vocabulary
          </button>
        </div>
        <ul className="lp-stats">
          <li>
            <strong>{questionCount}</strong>
            <span>questions written</span>
          </li>
          <li>
            <strong>{OBJECTIVES.length}/{OBJECTIVES.length}</strong>
            <span>objectives covered</span>
          </li>
          <li>
            <strong>{lectureCount}</strong>
            <span>lecture links</span>
          </li>
          <li>
            <strong>{FLASHCARDS.length}</strong>
            <span>flashcards</span>
          </li>
        </ul>
      </header>

      {/* ---------- what to know before starting ---------- */}
      <section className="lp-section">
        <h2 className="lp-h2">Before you start, four things</h2>
        <div className="lp-cards">
          <article className="lp-card">
            <h3>Nothing here is stored anywhere</h3>
            <p>
              No account, no sign-up, no server. Every answer is graded in your browser. What that
              buys you is privacy. What it costs you is that your progress lives in this browser
              only, so it will not follow you to your phone.
            </p>
          </article>
          <article className="lp-card">
            <h3>Every question is written from the objectives</h3>
            <p>
              Not scraped from a real exam. Braindump sites will get your certification revoked,
              and their questions are stale anyway. These are written against CompTIA's published
              objectives, and a test fails the build if any of the {OBJECTIVES.length} sub-objectives
              has nothing behind it.
            </p>
          </article>
          <article className="lp-card">
            <h3>The exam sim is not a score predictor</h3>
            <p>
              The real exam scores {EXAM.scaledPass} out of {EXAM.scaledMax} on a scale that is not
              a percentage, so no practice tool can convert a raw percent into a scaled score.
              Anything claiming otherwise is guessing. Use it to find weak domains.
            </p>
          </article>
          <article className="lp-card">
            <h3>Get things wrong on purpose</h3>
            <p>
              Every miss opens a card with the definition, the exact trap the question was fishing
              for, and a link into Professor Messer's free lecture for that objective. Missing a
              question here is the cheapest way to learn something.
            </p>
          </article>
        </div>
      </section>

      {/* ---------- the path ---------- */}
      <section className="lp-section">
        <h2 className="lp-h2">A route through it, if you want one</h2>
        <p className="lp-sub">
          You can jump anywhere from the tabs at the top. If you would rather be told where to
          start, go in this order.
        </p>
        <ol className="lp-path">
          {PATHS.map((p) => (
            <li key={p.step + p.title}>
              <button className="lp-step" onClick={() => onGo(p.target, p.tail)}>
                <span className="lp-step-num">{p.step}</span>
                <span className="lp-step-body">
                  <span className="lp-step-title">{p.title}</span>
                  <span className="lp-step-copy">{p.copy}</span>
                  <span className="lp-step-meta">{p.meta}</span>
                </span>
                <span className="lp-step-go" aria-hidden>
                  →
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- exam facts ---------- */}
      <section className="lp-section">
        <h2 className="lp-h2">The exam itself</h2>
        <div className="lp-facts">
          {FACTS.map((f) => (
            <div key={f.label} className="lp-fact">
              <span className="lp-fact-label">{f.label}</span>
              <strong>{f.value}</strong>
              <span className="lp-fact-note">{f.note}</span>
            </div>
          ))}
        </div>

        <h3 className="lp-h3">Where the marks actually are</h3>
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
        <p className="domain-note">
          Security Operations alone is more than a quarter of the exam. Together with Threats it is
          half. If you are short on time, that is where the time goes.
        </p>
      </section>

      {/* ---------- story ---------- */}
      <section className="lp-section lp-story">
        <h2 className="lp-h2">Why this exists</h2>
        <p>
          I built a version of this while studying for Network+, then sat the exam and found out
          the hard way which half I had prepared for. I aced the multiple choice and missed every
          single performance-based question. The flashcards had done their job. The simulations
          were the part I had never practised.
        </p>
        <p>
          So this one is built the other way around. The drills come first, the PBQs are treated as
          the main event rather than a bonus, and the Confusion Pairs drill exists because when I
          went back through my own study logs, nearly every question I got wrong was the same
          handful of lookalike terms over and over. NAC or DLP. RTO or RPO. Spraying or stuffing.
          Not one of them was a concept I had never heard of.
        </p>
        <p>
          It is free and it always will be. If it saves you one retake, that is the whole point.
        </p>
        <p className="lp-credit">
          The lecture links go to{' '}
          <a href="https://www.professormesser.com/" target="_blank" rel="noopener noreferrer">
            Professor Messer
          </a>
          , whose Security+ course is free and is the reason a lot of people pass this exam. He is
          not affiliated with this tool. Neither is CompTIA.
        </p>
      </section>
    </div>
  );
}
