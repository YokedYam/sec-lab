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
import { Landing } from './components/Landing';
import type { LandingTarget } from './components/Landing';
import { CURRENT_VERSION } from './changelog';
import { EXAM } from './study';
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
            <div className="brand-title">Security+ Study Tool</div>
            <div className="brand-sub">{EXAM.code} drills, PBQs and a full exam sim</div>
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
        <Landing onGo={(t: LandingTarget, tail?: string) => go(t as Section, tail)} />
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
