import { useMemo, useState } from 'react';
import { ExamShell, ExamQuestionPanel, ExamScore } from './ExamChrome';
import { subnetFacts } from '../study';
import { shuffle } from '../shuffle';

// The three-company merger PBQ.
//
// This is the one Johnny missed on the real exam: three sites with wildly
// different host counts, several conditions to satisfy at once, and a security
// requirement sitting on top of the addressing. The trap is that it reads like
// "put it all in one class C" and 10,000 hosts will never fit in a /24.

interface Site {
  id: string;
  name: string;
  hosts: number;
  currentBlock: string;
  base: string; // where its allocation starts
  cidr: number;
  note: string;
}

// Ordered the way the answer has to be built: biggest first, inside each block.
const SITES: Site[] = [
  {
    id: 'c',
    name: 'Company C',
    hosts: 10000,
    currentBlock: '10.0.0.0/8',
    base: '10.0.0.0',
    cidr: 18,
    note: 'Ten thousand devices will not fit anywhere in the 192.168 space, so Company C keeps the 10.0.0.0/8 block it already has and takes the first slice of it.',
  },
  {
    id: 'b',
    name: 'Company B',
    hosts: 100,
    currentBlock: '192.168.1.0/24',
    base: '192.168.1.0',
    cidr: 25,
    note: 'The larger of the two small sites, so it is allocated first and takes the bottom half of the /24.',
  },
  {
    id: 'a',
    name: 'Company A',
    hosts: 32,
    currentBlock: '192.168.1.0/24',
    base: '192.168.1.128',
    cidr: 26,
    note: 'Allocated after Company B, starting at the next free address. A /27 holds 30 usable addresses, which is two short of 32, so this one has to be a /26.',
  },
];

type FieldId = 'cidr' | 'mask' | 'network' | 'first' | 'last' | 'broadcast';

const FIELDS: { id: FieldId; label: string; width: number }[] = [
  { id: 'cidr', label: 'Prefix', width: 62 },
  { id: 'network', label: 'Network address', width: 130 },
  { id: 'mask', label: 'Subnet mask', width: 130 },
  { id: 'first', label: 'First usable', width: 130 },
  { id: 'last', label: 'Last usable', width: 130 },
  { id: 'broadcast', label: 'Broadcast', width: 130 },
];

type Answers = Record<string, Partial<Record<FieldId, string>>>;

interface Control {
  id: string;
  text: string;
  correct: boolean;
  why: string;
}

// The security half of the question. Two right answers, three plausible wrongs.
// Declared out of order on purpose: with the correct pair at the top of the
// list you can pick them by position without reading them. The list is also
// shuffled at render, so this is belt and braces.
const CONTROLS: Control[] = [
  {
    id: 'nat-each',
    text: 'NAT each company behind a single public address so they cannot see each other.',
    correct: false,
    why: 'NAT translates traffic leaving for the internet. It does nothing about traffic moving between the three internal networks, which is what the requirement is about.',
  },
  {
    id: 'vlan',
    text: 'Put each company in its own VLAN so the three never share a broadcast domain.',
    correct: true,
    why: 'Separate subnets on a shared switch are still one broadcast domain unless you separate them at layer 2 as well. The VLAN is what makes the split real.',
  },
  {
    id: 'dhcp-res',
    text: 'Use DHCP reservations so each company always gets the same addresses.',
    correct: false,
    why: 'Reservations are an addressing convenience, not a security control. Nothing stops a host from setting a static address and reaching whatever it likes.',
  },
  {
    id: 'firewall',
    text: 'Route between the three networks through a firewall, with an explicit deny from each company to the other two before any permit.',
    correct: true,
    why: 'A plain router forwards between connected subnets by default. Different subnets are not isolation on their own. The explicit deny is what turns the boundary into a control, and it has to sit above the permits because rules are read top down.',
  },
  {
    id: 'same-subnet',
    text: 'Put all three companies in one large subnet so a single ACL can cover everyone.',
    correct: false,
    why: 'One subnet means one broadcast domain and no boundary at all to write an ACL against. This is the opposite of the requirement.',
  },
];

const SCENARIO = [
  'Company A, Company B and Company C have merged and are consolidating onto one network under a single IT team.',
  'Company A has 32 devices and currently uses 192.168.1.0/24. Company B has 100 devices and also uses 192.168.1.0/24. Company C has 10,000 devices on 10.0.0.0/8.',
  'The merged network has to use private address space only, every site needs room for the devices it already has, and no subnet may overlap another.',
  'Security requirement from the new CISO: after the merger, hosts at one company must not be able to reach hosts at another without passing an inspection point.',
];

const INSTRUCTIONS = [
  'Company C keeps the 10.0.0.0/8 block and its allocation starts at 10.0.0.0.',
  'Company A and Company B share the single block 192.168.1.0/24. Allocate them largest first, starting at 192.168.1.0, with no gap between them.',
  'For each site enter the prefix length, network address, subnet mask, first and last usable host, and broadcast address.',
  'Then pick every control that satisfies the security requirement. There is more than one.',
  'Use the smallest subnet that fits each site. Remember that the network address and the broadcast address are not usable hosts.',
];

const norm = (s: string): string => s.trim().replace(/\s+/g, '');
const normCidr = (s: string): string => norm(s).replace(/^\//, '');

export function MergeAddressingDrill({ onBack }: { onBack: () => void }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [picked, setPicked] = useState<string[]>([]);
  const [showQ, setShowQ] = useState(true);
  const [graded, setGraded] = useState(false);
  // Bumped on reset so the control list comes back in a different order. Left
  // in its declared order the two right answers sit at the top every time,
  // which is a pattern you can pass on without reading them.
  const [gen, setGen] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const controlOrder = useMemo(() => shuffle(CONTROLS), [gen]);

  const expected = useMemo(
    () =>
      SITES.map((site) => {
        const f = subnetFacts(site.base, site.cidr);
        return {
          site,
          facts: f,
          values: {
            cidr: String(site.cidr),
            network: f.network,
            mask: f.mask,
            first: f.firstHost,
            last: f.lastHost,
            broadcast: f.broadcast,
          } as Record<FieldId, string>,
        };
      }),
    [],
  );

  const set = (siteId: string, field: FieldId, value: string) => {
    setAnswers((prev) => ({ ...prev, [siteId]: { ...prev[siteId], [field]: value } }));
  };

  const toggle = (id: string) => {
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const fieldOk = (siteId: string, field: FieldId, want: string): boolean => {
    const got = answers[siteId]?.[field] ?? '';
    if (!got.trim()) return false;
    return field === 'cidr' ? normCidr(got) === want : norm(got) === want;
  };

  const rows = useMemo(
    () =>
      expected.map((row) => ({
        ...row,
        fields: FIELDS.map((f) => ({
          ...f,
          want: row.values[f.id],
          got: answers[row.site.id]?.[f.id] ?? '',
          ok: fieldOk(row.site.id, f.id, row.values[f.id]),
        })),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [expected, answers],
  );

  const addressingCorrect = rows.reduce((n, r) => n + r.fields.filter((f) => f.ok).length, 0);
  const addressingTotal = rows.length * FIELDS.length;

  const controlResults = CONTROLS.map((c) => ({ ...c, chosen: picked.includes(c.id), ok: picked.includes(c.id) === c.correct }));
  const controlsCorrect = controlResults.filter((c) => c.ok).length;

  const correct = addressingCorrect + controlsCorrect;
  const total = addressingTotal + CONTROLS.length;

  const reset = () => {
    setAnswers({});
    setPicked([]);
    setGraded(false);
    setGen((n) => n + 1);
  };

  const insight = useMemo(() => {
    if (!graded) return '';
    const sizeMiss = rows.filter((r) => !r.fields[0].ok);
    const aRow = rows.find((r) => r.site.id === 'a');
    if (aRow && !aRow.fields[0].ok && normCidr(aRow.fields[0].got) === '27') {
      return 'Company A is the whole trap. A /27 gives you 32 addresses and 30 usable ones, because the network address and the broadcast address are never assignable. Thirty-two devices needs a /26. This exact off-by-two is the most common way people lose this question.';
    }
    if (sizeMiss.length) {
      return 'The prefix lengths are where this went wrong, and everything else on a row is downstream of getting that right. Work it as 2^h minus 2 is greater than or equal to the host count, then pick the smallest prefix that clears the bar, then do the address math.';
    }
    const overlap = rows.every((r) => r.fields[0].ok) && rows.some((r) => !r.fields[1].ok);
    if (overlap) {
      return 'The sizes are right and the starting addresses are not, which means the allocation order slipped. Largest block first, then each next site starts at the address right after the previous broadcast. Allocating out of order strands space you cannot get back.';
    }
    if (controlsCorrect < CONTROLS.length) {
      return 'The addressing is solid. The security half is the part to sit with: separate subnets are not isolation by themselves, because a router will happily forward between two networks it is connected to. The VLAN separates them and the explicit deny is what actually enforces the boundary.';
    }
    return 'Clean run on both halves, including the /26 that catches most people on Company A. Do it once more from a blank sheet, out loud, and it is yours.';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graded, rows, controlsCorrect]);

  return (
    <ExamShell
      title="Multi-Site Addressing Sim"
      lead="Three companies merge onto one network. Size every subnet, allocate without overlap, then secure the boundary."
      sectionLabel="Post-Merger Addressing Plan"
      onSubmit={() => setGraded(true)}
      submitLabel={graded ? 'Re-check' : 'Submit'}
      onReset={reset}
      onShowQuestion={() => setShowQ((v) => !v)}
      questionOpen={showQ}
      onBack={onBack}
    >
      <div className="csim-work">
        {showQ && (
          <ExamQuestionPanel
            scenario={SCENARIO}
            instructions={INSTRUCTIONS}
            footNote="Reset All Answers clears the table and the control list."
            onClose={() => setShowQ(false)}
          />
        )}
        <div className="merge-main">
          <div className="merge-req">
            {SITES.map((s) => (
              <div key={s.id} className="merge-req-card">
                <span className="merge-req-name">{s.name}</span>
                <span className="merge-req-hosts">{s.hosts.toLocaleString()} devices</span>
                <span className="merge-req-block">currently {s.currentBlock}</span>
              </div>
            ))}
          </div>

          <div className="merge-tablewrap">
            <table className="merge-table">
              <thead>
                <tr>
                  <th>Site</th>
                  {FIELDS.map((f) => (
                    <th key={f.id}>{f.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.site.id}>
                    <th scope="row">
                      <span className="merge-row-name">{r.site.name}</span>
                      <span className="merge-row-hosts">{r.site.hosts.toLocaleString()} devices</span>
                      <span className="merge-row-start">starts at {r.site.base}</span>
                    </th>
                    {r.fields.map((f) => (
                      <td key={f.id}>
                        <input
                          className={graded ? (f.ok ? 'merge-in ok' : 'merge-in bad') : 'merge-in'}
                          style={{ width: f.width }}
                          value={f.got}
                          spellCheck={false}
                          autoComplete="off"
                          placeholder={f.id === 'cidr' ? '/24' : ''}
                          onChange={(e) => set(r.site.id, f.id, e.target.value)}
                          aria-label={`${r.site.name} ${f.label}`}
                        />
                        {graded && !f.ok && <span className="merge-want">{f.id === 'cidr' ? `/${f.want}` : f.want}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="merge-controls">
            <h3>Security requirement</h3>
            <p className="merge-controls-lead">
              Pick every control that stops hosts at one company reaching hosts at another without inspection.
            </p>
            {controlOrder.map((c) => {
              const res = controlResults.find((x) => x.id === c.id)!;
              const cls = graded ? (res.ok ? 'merge-ctl ok' : 'merge-ctl bad') : 'merge-ctl';
              return (
                <label key={c.id} className={cls}>
                  <input type="checkbox" checked={picked.includes(c.id)} onChange={() => toggle(c.id)} />
                  <span>{c.text}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {graded && (
        <div className="csim-results">
          <ExamScore correct={correct} total={total} passLabel="Plan accepted" failLabel="Plan rejected" />
          {insight && (
            <div className="csim-insight">
              <span className="csim-insight-tag">What this run says</span>
              <p>{insight}</p>
            </div>
          )}
          <div className="csim-parts">
            {rows.map((r) => {
              const ok = r.fields.every((f) => f.ok);
              return (
                <div key={r.site.id} className={ok ? 'csim-part ok' : 'csim-part bad'}>
                  <div className="csim-part-head">
                    <span className="csim-part-mark">{ok ? '✓' : '✕'}</span>
                    <span>
                      {r.site.name}: {r.facts.network}/{r.site.cidr}, {r.facts.hostCount.toLocaleString()} usable for{' '}
                      {r.site.hosts.toLocaleString()} devices
                    </span>
                  </div>
                  <p className="csim-part-why">{r.site.note}</p>
                </div>
              );
            })}
            {controlResults
              .filter((c) => !c.ok)
              .map((c) => (
                <div key={c.id} className="csim-part bad">
                  <div className="csim-part-head">
                    <span className="csim-part-mark">✕</span>
                    <span>{c.chosen ? 'Picked, and it does not satisfy the requirement' : 'Missed a control that does'}</span>
                  </div>
                  <p className="csim-part-why">
                    {c.text} {c.why}
                  </p>
                </div>
              ))}
          </div>
          <div className="csim-result-actions">
            <button className="csim-submit" onClick={reset}>
              Clear it and do it again
            </button>
          </div>
        </div>
      )}
    </ExamShell>
  );
}
