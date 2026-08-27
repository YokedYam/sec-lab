import { useCallback, useState } from 'react';
import { RECOVERY_METRICS, RISK_FORMULAS, money, riskFacts, sameNum } from '../study';

// Risk math, generated rather than banked.
//
// There are only three formulas and they never change, so a fixed question bank
// would be memorized in two passes. These are generated from random numbers, so
// the only way through is to actually run the arithmetic. The ARO inversion,
// where "once every four years" means 0.25 and not 4, is deliberately common.

interface Problem {
  asset: string;
  event: string;
  av: number;
  ef: number;
  years: number; // one event every N years, so ARO = 1/N
}

const ASSETS: [string, string, number][] = [
  ['the customer database', 'a ransomware outbreak', 250000],
  ['the warehouse inventory system', 'a flood in the loading dock', 180000],
  ['a fleet of field laptops', 'theft from vehicles', 90000],
  ['the payment processing platform', 'a card data breach', 600000],
  ['the manufacturing line controller', 'a firmware failure', 400000],
  ['the primary file server', 'a disk array failure', 120000],
];

const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function generate(): Problem {
  const [asset, event, base] = rand(ASSETS);
  const av = base + Math.floor(Math.random() * 5) * 10000;
  const ef = rand([0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]);
  const years = rand([1, 2, 2, 4, 5, 5, 10, 20]);
  return { asset, event, av, ef, years };
}

export function RiskDrill({ onResource }: { onResource: (topic: string) => void }) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sle, setSle] = useState('');
  const [aro, setAro] = useState('');
  const [ale, setAle] = useState('');
  const [checked, setChecked] = useState(false);
  const [done, setDone] = useState(0);
  const [clean, setClean] = useState(0);

  const start = useCallback(() => {
    setProblem(generate());
    setSle('');
    setAro('');
    setAle('');
    setChecked(false);
  }, []);

  const facts = problem ? riskFacts(problem.av, problem.ef, 1 / problem.years) : null;
  const sleOk = !!facts && sameNum(sle, facts.sle);
  const aroOk = !!facts && sameNum(aro, facts.aro);
  const aleOk = !!facts && sameNum(ale, facts.ale);

  const check = () => {
    if (checked) return;
    setChecked(true);
    setDone((n) => n + 1);
    if (sleOk && aroOk && aleOk) setClean((n) => n + 1);
  };

  if (!problem || !facts) {
    return (
      <div className="study study-drill">
        <div className="study-intro">
          <h1>Risk Math</h1>
          <p className="study-lead">
            Three formulas, and Domain 5 will make you use them under a clock. The numbers here are
            generated fresh every time, so you cannot memorize your way past the arithmetic.
          </p>
        </div>

        <div className="formula-cards">
          {RISK_FORMULAS.map((f) => (
            <div key={f.field} className="formula-card">
              <code>{f.formula}</code>
              <h3>{f.label}</h3>
              <p>{f.plain}</p>
            </div>
          ))}
        </div>

        <div className="drill-setup">
          <button className="btn accent big" onClick={start}>
            Give me a problem
          </button>
          <p className="drill-hint">
            The one that catches people: "once every four years" is an ARO of 0.25, not 4.
          </p>
        </div>

        <div className="port-reference">
          <h3>The recovery metrics, since they show up in the same questions</h3>
          <table className="port-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>In plain words</th>
                <th>The trap</th>
              </tr>
            </thead>
            <tbody>
              {RECOVERY_METRICS.map((m) => (
                <tr key={m.abbr}>
                  <td>
                    <strong>{m.abbr}</strong>
                    <span className="port-full">{m.full}</span>
                  </td>
                  <td>{m.plain}</td>
                  <td>{m.trap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const fieldClass = (ok: boolean) => (!checked ? '' : ok ? ' ok' : ' bad');

  return (
    <div className="study study-drill">
      <div className="drill-bar">
        <span className="drill-progress">{done} solved</span>
        <div className="drill-track">
          <div
            className="drill-track-fill"
            style={{ width: done ? `${(clean / done) * 100}%` : '0%' }}
          />
        </div>
        <span className="drill-score">{clean} clean</span>
      </div>

      <div className="drill-card">
        <p className="drill-cue">
          {problem.asset.charAt(0).toUpperCase() + problem.asset.slice(1)} is valued at{' '}
          <strong>{money(problem.av)}</strong>. {problem.event.charAt(0).toUpperCase()}
          {problem.event.slice(1)} would destroy <strong>{problem.ef * 100} percent</strong> of it,
          and the team expects one{' '}
          {problem.years === 1 ? 'every year' : `every ${problem.years} years`}.
        </p>

        <form
          className="drill-inputs stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (checked) start();
            else check();
          }}
        >
          <label className={fieldClass(sleOk)}>
            <span>SLE</span>
            <input value={sle} onChange={(e) => setSle(e.target.value)} disabled={checked} autoFocus placeholder="Single loss expectancy" autoComplete="off" />
          </label>
          <label className={fieldClass(aroOk)}>
            <span>ARO</span>
            <input value={aro} onChange={(e) => setAro(e.target.value)} disabled={checked} placeholder="Times per year" autoComplete="off" />
          </label>
          <label className={fieldClass(aleOk)}>
            <span>ALE</span>
            <input value={ale} onChange={(e) => setAle(e.target.value)} disabled={checked} placeholder="Annualized loss expectancy" autoComplete="off" />
          </label>
          {!checked && (
            <button className="btn accent" type="submit">
              Check
            </button>
          )}
        </form>

        {checked && (
          <div className={sleOk && aleOk && aroOk ? 'drill-feedback ok' : 'drill-feedback bad'}>
            <p className="drill-verdict">
              {sleOk && aleOk && aroOk ? 'All three right.' : 'Here is the working.'}
            </p>
            <ul className="risk-working">
              <li>
                SLE = AV x EF = {money(problem.av)} x {problem.ef} ={' '}
                <strong>{money(facts.sle)}</strong>
              </li>
              <li>
                ARO = one every {problem.years}{' '}
                {problem.years === 1 ? 'year' : 'years'} = <strong>{facts.aro}</strong>
              </li>
              <li>
                ALE = SLE x ARO = {money(facts.sle)} x {facts.aro} ={' '}
                <strong>{money(facts.ale)}</strong>
              </li>
            </ul>
            <p className="drill-tell">
              A control that removes this risk is worth up to {money(facts.ale)} a year. Spend more
              than that and the control costs more than the risk.
            </p>
            <div className="drill-actions">
              <button className="btn accent" onClick={start} autoFocus>
                Another one
              </button>
              <button className="btn small" onClick={() => onResource('risk-management')}>
                Review the topic
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
