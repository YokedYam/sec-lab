import { useCallback, useEffect, useState } from 'react';
import { QuizMode } from './components/QuizMode';
import { ExamSim } from './components/ExamSim';
import { DrillsHub } from './components/DrillsHub';
import { Flashcards } from './components/Flashcards';
import { MatchGame } from './components/MatchGame';
import { PbqMode } from './components/PbqMode';
import { TopicPanel } from './components/TopicPanel';
import { HelpModal } from './components/HelpModal';
import { WhatsNew } from './components/WhatsNew';
import { SessionTimer } from './components/SessionTimer';
import { MobileBanner } from './components/MobileNotice';
import { CURRENT_VERSION } from './changelog';
import { DOMAINS, EXAM } from './study';
import type { TopicId } from './study';
import { useIsMobile } from './useIsMobile';

type Section = 'home' | 'quiz' | 'exam' | 'drills' | 'cards' | 'match' | 'pbq';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'home', label: 'Start' },
  { id: 'drills', label: 'Drills' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'cards', label: 'Flashcards' },
  { id: 'match', label: 'Match' },
  { id: 'pbq', label: 'PBQs' },
  { id: 'exam', label: 'Exam Sim' },
];

interface Route {
  section: Section;
  drill?: string;
  pbq?: string;
}

// One hash-based route so any screen is linkable: #drills/confusion, #pbq/pbq-ir-order.
function readRoute(): Route {
  const [rawSection, rest] = window.location.hash.replace(/^#/, '').split('/');
  const section = SECTIONS.find((s) => s.id === rawSection)?.id ?? 'home';
  if (section === 'drills') return { section, drill: rest || undefined };
  if (section === 'pbq') return { section, pbq: rest || undefined };
  return { section };
}

const writeRoute = (r: Route) => {
  const tail = r.drill ?? r.pbq;
  const next = `#${r.section}${tail ? `/${tail}` : ''}`;
  if (window.location.hash !== next) window.history.replaceState(null, '', next);
};

const HOME_CARDS: { id: Section; tail?: string; eyebrow: string; title: string; copy: string }[] = [
  {
    id: 'drills',
    eyebrow: 'Start here',
    title: 'Drills',
    copy: 'The four things worth knowing cold: the pairs that get confused, the control grid, the secure protocol swaps, and the risk math. Short, repeatable, timed.',
  },
  {
    id: 'quiz',
    eyebrow: 'Build recall',
    title: 'Practice Quiz',
    copy: 'Easy mode for definitions, medium mode for scenarios. Miss one and you get the reason plus a link into the exact lecture that covers it.',
  },
  {
    id: 'cards',
    eyebrow: 'Fast review',
    title: 'Flashcards',
    copy: 'High-yield facts, one prompt at a time. Good for the ten minutes before you start something else.',
  },
  {
    id: 'pbq',
    eyebrow: 'The hard half',
    title: 'Performance-Based Questions',
    copy: 'Name the attack from the evidence, sort controls, order the response, type the protocol from memory. This is the part people fail.',
  },
  {
    id: 'exam',
    eyebrow: 'When you are close',
    title: 'Exam Simulation',
    copy: `${EXAM.questions} questions, ${EXAM.minutes} minutes, no going back. Scored by domain so you can see which one is dragging you down.`,
  },
];

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [topic, setTopic] = useState<TopicId | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [navOpen, setNavOpen] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => writeRoute(route), [route]);
  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute());
      setTopic(null);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((section: Section, tail?: string) => {
    setRoute(section === 'pbq' ? { section, pbq: tail } : { section, drill: tail });
    setTopic(null); // the drawer must not survive a section change
    setNavOpen(!isMobile);
  }, [isMobile]);

  const openTopic = useCallback((id: string) => setTopic(id as TopicId), []);
  const { section } = route;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          <div>
            <div className="brand-title">Sec+ Lab</div>
            <div className="brand-sub">drill the {EXAM.code} material you have to know cold</div>
            <a
              className="brand-by"
              href="https://johnnynguyen.cloud"
              target="_blank"
              rel="noopener noreferrer"
              title="Built by Johnny Nguyen, see more at johnnynguyen.cloud"
            >
              built by Johnny Nguyen ↗
            </a>
          </div>
        </div>
        {navOpen && (
          <nav className="sectionnav">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                className={section === s.id ? 'snav active' : 'snav'}
                onClick={() => go(s.id)}
              >
                {s.label}
              </button>
            ))}
          </nav>
        )}
        <div className="topbar-right">
          <button
            className="btn nav-toggle"
            onClick={() => setNavOpen((v) => !v)}
            aria-pressed={navOpen}
            title={navOpen ? 'Hide the section tabs' : 'Show the section tabs'}
          >
            <span aria-hidden>{navOpen ? '✕' : '☰'}</span>
            {navOpen ? 'Hide tabs' : SECTIONS.find((s) => s.id === section)?.label ?? 'Menu'}
          </button>
          <SessionTimer />
          <button
            className="btn version-pill"
            onClick={() => setShowWhatsNew(true)}
            title="See what changed in this build"
          >
            {CURRENT_VERSION.display}
          </button>
          <button className="btn accent" onClick={() => setShowHelp(true)}>
            Help
          </button>
        </div>
      </header>

      {isMobile && <MobileBanner />}

      {section === 'home' ? (
        <Home onGo={go} />
      ) : section === 'quiz' ? (
        <QuizMode onResource={openTopic} />
      ) : section === 'exam' ? (
        <ExamSim onExit={() => go('home')} />
      ) : section === 'drills' ? (
        <DrillsHub
          open={route.drill}
          onOpen={(id) => go('drills', id)}
          onResource={openTopic}
        />
      ) : section === 'cards' ? (
        <Flashcards onResource={openTopic} />
      ) : section === 'match' ? (
        <MatchGame />
      ) : (
        <PbqMode onResource={openTopic} openRequest={route.pbq ?? null} />
      )}

      {topic && <TopicPanel topic={topic} onClose={() => setTopic(null)} />}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      {showWhatsNew && <WhatsNew onClose={() => setShowWhatsNew(false)} />}
    </div>
  );
}

function Home({ onGo }: { onGo: (s: Section, tail?: string) => void }) {
  return (
    <div className="study study-home">
      <div className="study-intro">
        <h1>CompTIA Security+ {EXAM.code}</h1>
        <p className="study-lead">
          Everything here is built around one idea: Security+ does not test whether you have read
          the material. It tests whether you can pick the right term out of four that all sound
          correct, under a clock. So this is drills, scenarios, and simulations, not a textbook.
        </p>
        <p className="study-lead">
          Miss something and you get the reason it was wrong plus a link into the lecture that
          covers that exact objective. Nothing here needs an account and nothing is stored on a
          server.
        </p>
      </div>

      <div className="home-grid">
        {HOME_CARDS.map((c) => (
          <button key={c.id} className="home-card" onClick={() => onGo(c.id, c.tail)}>
            <span className="home-eyebrow">{c.eyebrow}</span>
            <h2>{c.title}</h2>
            <p>{c.copy}</p>
          </button>
        ))}
      </div>

      <div className="domain-strip">
        <h3>The five domains, and what they are worth</h3>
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
          Domain 4, Security Operations, is more than a quarter of the exam on its own. Domains 2
          and 4 together are half of it. Spend your time accordingly.
        </p>
      </div>
    </div>
  );
}
