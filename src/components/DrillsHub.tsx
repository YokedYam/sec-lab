import { ConfusionDrill } from './ConfusionDrill';
import { ControlGridDrill } from './ControlGridDrill';
import { ProtocolDrill } from './ProtocolDrill';
import { RiskDrill } from './RiskDrill';
import { CONFUSION_SETS } from '../confusionData';
import { CONTROLS } from '../controlsData';
import { PROTOCOL_PAIRS } from '../protocolDrillData';

// The four things worth knowing cold. Everything else on the exam you can
// reason toward; these you either have or you do not.

interface DrillMeta {
  id: string;
  title: string;
  eyebrow: string;
  copy: string;
  count: string;
}

const DRILLS: DrillMeta[] = [
  {
    id: 'confusion',
    title: 'Confusion Pairs',
    eyebrow: 'The one that moves your score',
    copy: 'NAC or DLP. RTO or RPO. Spraying or stuffing. The exam picks its wrong answers from a short list of neighbours, and this drills the scenario cue that separates each one.',
    count: `${CONFUSION_SETS.length} pairs, ${CONFUSION_SETS.reduce((n, s) => n + s.cues.length, 0)} cues`,
  },
  {
    id: 'controls',
    title: 'The Control Grid',
    eyebrow: 'Objective 1.1',
    copy: 'Four categories crossed with six functions. You place both axes on every control, because knowing one and guessing the other is how people lose these.',
    count: `${CONTROLS.length} controls`,
  },
  {
    id: 'protocols',
    title: 'Secure Protocol Swaps',
    eyebrow: 'Objective 4.5',
    copy: 'Telnet to SSH. LDAP 389 to LDAPS 636. You type the replacement and the port from memory, no multiple choice to recognize.',
    count: `${PROTOCOL_PAIRS.length} pairs`,
  },
  {
    id: 'risk',
    title: 'Risk Math',
    eyebrow: 'Objective 5.2',
    copy: 'SLE, ARO, ALE, with numbers generated fresh every round so you have to actually do the arithmetic. Plus the RTO, RPO, MTTR and MTBF set.',
    count: 'Endless',
  },
];

export function DrillsHub({
  open,
  onOpen,
  onResource,
}: {
  open?: string;
  onOpen: (id?: string) => void;
  onResource: (topic: string) => void;
}) {
  if (open === 'confusion') return <Framed onBack={onOpen}><ConfusionDrill onResource={onResource} /></Framed>;
  if (open === 'controls') return <Framed onBack={onOpen}><ControlGridDrill onResource={onResource} /></Framed>;
  if (open === 'protocols') return <Framed onBack={onOpen}><ProtocolDrill onResource={onResource} /></Framed>;
  if (open === 'risk') return <Framed onBack={onOpen}><RiskDrill onResource={onResource} /></Framed>;

  return (
    <div className="study study-home">
      <div className="study-intro">
        <h1>Drills</h1>
        <p className="study-lead">
          Four things you either know cold or you do not. Each one is short enough to run in a
          break and repeatable enough to run every day.
        </p>
      </div>
      <div className="home-grid">
        {DRILLS.map((d) => (
          <button key={d.id} className="home-card" onClick={() => onOpen(d.id)}>
            <span className="home-eyebrow">{d.eyebrow}</span>
            <h2>{d.title}</h2>
            <p>{d.copy}</p>
            <span className="home-count">{d.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Framed({ onBack, children }: { onBack: (id?: string) => void; children: React.ReactNode }) {
  return (
    <div className="framed">
      <button className="btn back-link" onClick={() => onBack(undefined)}>
        ← All drills
      </button>
      {children}
    </div>
  );
}
