import { useEffect, useMemo, useRef, useState } from 'react';
import { ExamShell, ExamQuestionPanel, ExamWindow, ExamScore } from './ExamChrome';
import { ExamDiagram } from './ExamDiagram';
import { runCommand } from './switchCli';
import { prompt } from './switchSimData';
import type { SwitchState } from './switchSimData';
import { VLAN_FAULT_SCENARIO, PORT_FAULT_SCENARIO } from './switchFaultScenarios';
import { shuffle } from '../shuffle';
import type { FaultScenario } from './switchFaultScenarios';

// Switch PBQ in the shape the real exam uses. A topology you click into, a
// console per switch for investigating, and two dropdowns per ticket: what the
// problem is, what the solution is. The console does not grade you. Reading it
// correctly is what gets the dropdowns right.

interface Line {
  text: string;
  kind: 'cmd' | 'out';
}

const BANNER = ['Press RETURN to get started.', '', 'Type help for the commands this switch accepts.', ''];

function Console({
  state,
  lines,
  onRun,
}: {
  state: SwitchState;
  lines: Line[];
  onRun: (cmd: string) => void;
}) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [lines]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const cmd = input;
      setInput('');
      if (cmd.trim()) {
        setHistory((h) => [cmd, ...h]);
        setHIdx(-1);
      }
      onRun(cmd);
      return;
    }
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const next = Math.min(hIdx + 1, history.length - 1);
      setHIdx(next);
      setInput(history[next]);
    }
    if (e.key === 'ArrowDown' && history.length) {
      e.preventDefault();
      const next = Math.max(hIdx - 1, -1);
      setHIdx(next);
      setInput(next === -1 ? '' : history[next]);
    }
  };

  return (
    <div className="csim-term swf-term">
      {lines.map((l, i) => (
        <div key={i} className={l.kind === 'cmd' ? 'csim-term-cmd' : 'csim-term-out'}>
          {l.text || ' '}
        </div>
      ))}
      <div className="csim-term-input">
        <span>{prompt(state)}</span>
        <input
          value={input}
          autoFocus
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          aria-label={`${state.hostname} console`}
        />
      </div>
      <div ref={endRef} />
    </div>
  );
}

function SwitchFaultDrill({ scenario, onBack }: { scenario: FaultScenario; onBack: () => void }) {
  const consoles = useMemo(() => scenario.consoles(), [scenario]);

  const [states, setStates] = useState<Record<string, SwitchState>>(() =>
    Object.fromEntries(consoles.map((c) => [c.id, c.state])),
  );
  const [logs, setLogs] = useState<Record<string, Line[]>>(() =>
    Object.fromEntries(consoles.map((c) => [c.id, BANNER.map((t) => ({ text: t, kind: 'out' as const }))])),
  );
  const [open, setOpen] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, { problem?: string; solution?: string }>>({});
  // which consoles the student actually ran a show command on
  const [looked, setLooked] = useState<string[]>([]);
  const [showQ, setShowQ] = useState(true);
  const [graded, setGraded] = useState(false);
  // Bumped on reset so the dropdowns come back in a different order.
  const [gen, setGen] = useState(0);

  // Every ticket gets its own ordering. Sharing one order across all of them
  // means the answers line up down the page and you can pattern-match the
  // positions instead of reading the symptom, which is the habit these are
  // meant to break.
  const options = useMemo(() => {
    const out: Record<string, { problems: string[]; solutions: string[] }> = {};
    for (const t of scenario.tickets) {
      out[t.id] = { problems: shuffle(scenario.problemOptions), solutions: shuffle(scenario.solutionOptions) };
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario, gen]);

  const openWin = (id: string) => setOpen((prev) => (prev.includes(id) ? [...prev.filter((x) => x !== id), id] : [...prev, id]));
  const closeWin = (id: string) => setOpen((prev) => prev.filter((x) => x !== id));

  const run = (id: string, cmd: string) => {
    const state = states[id];
    const at = prompt(state);
    const res = runCommand(state, cmd);
    setStates((prev) => ({ ...prev, [id]: res.state }));
    if (/^\s*(sh|sho|show)\b/i.test(cmd)) setLooked((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setLogs((prev) => ({
      ...prev,
      [id]: [...prev[id], { text: `${at}${cmd}`, kind: 'cmd' }, ...res.out.map((t) => ({ text: t, kind: 'out' as const }))],
    }));
  };

  const results = useMemo(
    () =>
      scenario.tickets.map((t) => {
        const a = answers[t.id] ?? {};
        return {
          ticket: t,
          problemPick: a.problem ?? '',
          solutionPick: a.solution ?? '',
          problemOk: a.problem === t.problem,
          solutionOk: a.solution === t.solution,
        };
      }),
    [scenario, answers],
  );

  const correct = results.reduce((n, r) => n + (r.problemOk ? 1 : 0) + (r.solutionOk ? 1 : 0), 0);
  const total = results.length * 2;
  const answeredAll = results.every((r) => r.problemPick && r.solutionPick);

  const reset = () => {
    const fresh = scenario.consoles();
    setStates(Object.fromEntries(fresh.map((c) => [c.id, c.state])));
    setLogs(Object.fromEntries(fresh.map((c) => [c.id, BANNER.map((t) => ({ text: t, kind: 'out' as const }))])));
    setAnswers({});
    setLooked([]);
    setGraded(false);
    setGen((n) => n + 1);
  };

  const insight = useMemo(() => {
    if (!graded) return '';
    if (!looked.length) {
      return 'You answered without opening a console. Even if the guesses landed, that is the habit the exam is testing you out of. Every one of these faults is one show command away, and on a real network guessing is how you change the wrong thing on a live switch.';
    }
    const missed = results.filter((r) => !r.problemOk || !r.solutionOk);
    if (!missed.length) return scenario.takeaway;
    const rightProblemWrongFix = results.filter((r) => r.problemOk && !r.solutionOk);
    if (rightProblemWrongFix.length === missed.length) {
      return 'You diagnosed every fault correctly and then picked the wrong fix, which is the better half to have right. Go back over the solution list: each one names an actual command, and matching a fault to its command is pure repetition. Open the console and type the fix you should have picked.';
    }
    return `${missed.length} ticket${missed.length === 1 ? '' : 's'} to review. Read the reason under each one, then reset and work them again from the console instead of from the ticket text. The symptom the user reports is never enough on its own, that is the entire point of these questions.`;
  }, [graded, results, looked, scenario.takeaway]);

  return (
    <ExamShell
      title={scenario.title}
      lead={scenario.lead}
      sectionLabel={scenario.sectionLabel}
      onSubmit={() => setGraded(true)}
      submitLabel={graded ? 'Re-check' : 'Submit'}
      submitDisabled={!answeredAll && !graded}
      onReset={reset}
      onShowQuestion={() => setShowQ((v) => !v)}
      questionOpen={showQ}
      onBack={onBack}
    >
      <div className="csim-work">
        {showQ && (
          <ExamQuestionPanel
            scenario={scenario.scenario}
            instructions={scenario.instructions}
            footNote={scenario.footNote}
            onClose={() => setShowQ(false)}
          />
        )}
        <div className="swf-main">
          <ExamDiagram diagram={scenario.diagram} openIds={open} onOpen={openWin} />

          <div className="swf-tickets">
            <div className="swf-tickets-head">
              <h3>Trouble tickets</h3>
              <span>Choose a problem and a solution for each one. Both dropdowns are scored.</span>
            </div>
            {results.map((r, i) => (
              <div key={r.ticket.id} className={graded ? (r.problemOk && r.solutionOk ? 'swf-ticket ok' : 'swf-ticket bad') : 'swf-ticket'}>
                <div className="swf-ticket-head">
                  <span className="swf-ticket-n">{i + 1}</span>
                  <div>
                    <span className="swf-ticket-from">{r.ticket.from}</span>
                    <p className="swf-ticket-report">{r.ticket.report}</p>
                  </div>
                </div>
                <div className="swf-ticket-picks">
                  <label>
                    <span>Problem</span>
                    <select
                      className={graded ? (r.problemOk ? 'swf-select ok' : 'swf-select bad') : 'swf-select'}
                      value={r.problemPick}
                      onChange={(e) => setAnswers((p) => ({ ...p, [r.ticket.id]: { ...p[r.ticket.id], problem: e.target.value } }))}
                      aria-label={`Ticket ${i + 1} problem`}
                    >
                      <option value="">Select the problem</option>
                      {options[r.ticket.id].problems.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Solution</span>
                    <select
                      className={graded ? (r.solutionOk ? 'swf-select ok' : 'swf-select bad') : 'swf-select'}
                      value={r.solutionPick}
                      onChange={(e) => setAnswers((p) => ({ ...p, [r.ticket.id]: { ...p[r.ticket.id], solution: e.target.value } }))}
                      aria-label={`Ticket ${i + 1} solution`}
                    >
                      <option value="">Select the solution</option>
                      {options[r.ticket.id].solutions.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            ))}
            {!answeredAll && !graded && (
              <p className="swf-note">Every dropdown has to be filled in before you can submit, the same as the real thing.</p>
            )}
          </div>
        </div>

        {consoles
          .filter((c) => open.includes(c.id))
          .map((c) => (
            <ExamWindow
              key={c.id}
              name={c.name}
              x={c.x}
              y={c.y}
              width={620}
              z={40 + open.indexOf(c.id)}
              onFocus={() => openWin(c.id)}
              onClose={() => closeWin(c.id)}
            >
              <Console state={states[c.id]} lines={logs[c.id]} onRun={(cmd) => run(c.id, cmd)} />
            </ExamWindow>
          ))}
      </div>

      {graded && (
        <div className="csim-results">
          <ExamScore correct={correct} total={total} passLabel="All three diagnosed" failLabel="Review the tickets below" />
          {insight && (
            <div className="csim-insight">
              <span className="csim-insight-tag">What this run says</span>
              <p>{insight}</p>
            </div>
          )}
          <div className="csim-parts">
            {results.map((r, i) => {
              const ok = r.problemOk && r.solutionOk;
              return (
                <div key={r.ticket.id} className={ok ? 'csim-part ok' : 'csim-part bad'}>
                  <div className="csim-part-head">
                    <span className="csim-part-mark">{ok ? '✓' : '✕'}</span>
                    <span>
                      Ticket {i + 1}, {r.ticket.from}
                    </span>
                  </div>
                  <div className="csim-part-diff">
                    <span className={r.problemOk ? 'ok-text' : 'bad-text'}>
                      Problem: {r.ticket.problem}
                      {!r.problemOk && r.problemPick ? ` (you picked: ${r.problemPick})` : ''}
                    </span>
                    <span className={r.solutionOk ? 'ok-text' : 'bad-text'}>
                      Solution: {r.ticket.solution}
                      {!r.solutionOk && r.solutionPick ? ` (you picked: ${r.solutionPick})` : ''}
                    </span>
                    <span>
                      Where to see it: <code>{r.ticket.evidence}</code> on {r.ticket.evidenceOn.toUpperCase()}
                    </span>
                  </div>
                  <p className="csim-part-why">{r.ticket.why}</p>
                </div>
              );
            })}
          </div>
          <div className="csim-result-actions">
            <button className="csim-submit" onClick={reset}>
              Reset and work it again
            </button>
          </div>
        </div>
      )}
    </ExamShell>
  );
}

export function SwitchVlanFaultDrill({ onBack }: { onBack: () => void }) {
  return <SwitchFaultDrill scenario={VLAN_FAULT_SCENARIO} onBack={onBack} />;
}

export function SwitchPortFaultDrill({ onBack }: { onBack: () => void }) {
  return <SwitchFaultDrill scenario={PORT_FAULT_SCENARIO} onBack={onBack} />;
}
