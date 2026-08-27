import { useCallback, useState } from 'react';
import { PROTOCOL_PAIRS, STANDALONE_PORTS } from '../protocolDrillData';
import type { ProtocolPair } from '../protocolDrillData';
import { norm } from '../study';
import { shuffle } from '../shuffle';

// The Security+ version of a port drill.
//
// Net+ asks what port FTP uses. Security+ asks what you should replace it with
// and on what port. So you type both halves from memory, because recognizing
// "SFTP" in a list is a different skill from producing it.

type Phase = 'setup' | 'run' | 'done';

interface Answer {
  pair: ProtocolPair;
  nameOk: boolean;
  portOk: boolean;
}

const portMatches = (typed: string, expected: string): boolean => {
  const want = expected.split('/').map((p) => p.trim());
  const got = norm(typed).replace(/[^0-9/ ]/g, ' ').split(/[/\s]+/).filter(Boolean);
  return want.every((w) => got.includes(w));
};

export function ProtocolDrill({ onResource }: { onResource: (topic: string) => void }) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [queue, setQueue] = useState<ProtocolPair[]>([]);
  const [pos, setPos] = useState(0);
  const [name, setName] = useState('');
  const [port, setPort] = useState('');
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);

  const start = useCallback(() => {
    setQueue(shuffle(PROTOCOL_PAIRS));
    setPos(0);
    setName('');
    setPort('');
    setChecked(false);
    setAnswers([]);
    setPhase('run');
  }, []);

  const pair = queue[pos];

  const check = () => {
    if (!pair || checked) return;
    const nameOk = pair.accept.some((a) => norm(a) === norm(name));
    const portOk = portMatches(port, pair.secure.port);
    setAnswers((a) => [...a, { pair, nameOk, portOk }]);
    setChecked(true);
  };

  const next = () => {
    setName('');
    setPort('');
    setChecked(false);
    if (pos + 1 >= queue.length) setPhase('done');
    else setPos((p) => p + 1);
  };

  if (phase === 'setup') {
    return (
      <div className="study study-drill">
        <div className="study-intro">
          <h1>Secure Protocol Swaps</h1>
          <p className="study-lead">
            A scan comes back with Telnet on 23 and LDAP on 389. The exam does not want you to
            recognize them, it wants you to say what they should be instead, and on what port.
          </p>
          <p className="study-lead">
            So you type both halves. No multiple choice. There are {PROTOCOL_PAIRS.length} pairs and
            they are all fair game.
          </p>
        </div>

        <div className="drill-setup">
          <button className="btn accent big" onClick={start}>
            Start the drill
          </button>
        </div>

        <div className="port-reference">
          <h3>Ports that stand on their own</h3>
          <p className="drill-hint">
            These are not swaps, they are just worth knowing. Read them once, then go do the drill.
          </p>
          <table className="port-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Port</th>
                <th>Why it matters</th>
              </tr>
            </thead>
            <tbody>
              {STANDALONE_PORTS.map((p) => (
                <tr key={p.abbr}>
                  <td>
                    <strong>{p.abbr}</strong>
                    <span className="port-full">{p.full}</span>
                  </td>
                  <td className="port-num">
                    {p.port}
                    <span className="port-transport">{p.transport}</span>
                  </td>
                  <td>{p.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (phase === 'done') {
    const clean = answers.filter((a) => a.nameOk && a.portOk).length;
    const missed = answers.filter((a) => !a.nameOk || !a.portOk);
    return (
      <div className="study study-drill">
        <div className="drill-result">
          <h1>
            {clean} <span className="of">of</span> {answers.length}
          </h1>
          <p className="drill-result-sub">Both the protocol and the port had to be right.</p>
          {missed.length > 0 && (
            <ul className="drill-misses">
              {missed.map((a) => (
                <li key={a.pair.id}>
                  <div className="drill-miss-head">
                    <strong>
                      {a.pair.insecure.abbr} {a.pair.insecure.port} to {a.pair.secure.abbr}{' '}
                      {a.pair.secure.port}
                    </strong>
                    <span className="drill-miss-count">
                      {!a.nameOk && !a.portOk ? 'both' : !a.nameOk ? 'protocol' : 'port'}
                    </span>
                  </div>
                  <p className="drill-tell">{a.pair.why}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="drill-actions">
            <button className="btn accent" onClick={start}>
              Run it again
            </button>
            <button className="btn small" onClick={() => onResource('secure-protocols')}>
              Review the topic
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!pair) return null;
  const last = answers[answers.length - 1];

  return (
    <div className="study study-drill">
      <div className="drill-bar">
        <span className="drill-progress">
          {pos + 1} / {queue.length}
        </span>
        <div className="drill-track">
          <div
            className="drill-track-fill"
            style={{ width: `${((pos + (checked ? 1 : 0)) / queue.length) * 100}%` }}
          />
        </div>
        <span className="drill-score">
          {answers.filter((a) => a.nameOk && a.portOk).length} clean
        </span>
      </div>

      <div className="drill-card">
        <p className="drill-eyebrow">{pair.what}</p>
        <p className="drill-cue">
          A scan finds <strong>{pair.insecure.abbr}</strong> on {pair.transport.split(' ')[0]}{' '}
          {pair.insecure.port}. What replaces it, and on what port?
        </p>

        <form
          className="drill-inputs"
          onSubmit={(e) => {
            e.preventDefault();
            if (checked) next();
            else check();
          }}
        >
          <label>
            <span>Secure protocol</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={checked}
              autoFocus
              placeholder="e.g. SSH"
              autoComplete="off"
            />
          </label>
          <label>
            <span>Port</span>
            <input
              value={port}
              onChange={(e) => setPort(e.target.value)}
              disabled={checked}
              placeholder="e.g. 22"
              autoComplete="off"
              inputMode="numeric"
            />
          </label>
          {!checked && (
            <button className="btn accent" type="submit" disabled={!name.trim() || !port.trim()}>
              Check
            </button>
          )}
        </form>

        {checked && last && (
          <div className={last.nameOk && last.portOk ? 'drill-feedback ok' : 'drill-feedback bad'}>
            <p className="drill-verdict">
              {last.nameOk && last.portOk
                ? 'Both right.'
                : `${pair.secure.abbr} on ${pair.secure.port}.`}
            </p>
            <p>
              <strong>{pair.secure.full}</strong>, {pair.transport}.
            </p>
            <p className="drill-tell">{pair.why}</p>
            <button className="btn accent" onClick={next} autoFocus>
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
