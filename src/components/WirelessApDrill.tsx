import { useMemo, useState } from 'react';
import { ExamShell, ExamQuestionPanel, ExamWindow, ExamScore } from './ExamChrome';
import { ExamDiagram } from './ExamDiagram';
import type { Diagram } from './ExamDiagram';

// Wireless PBQ in the exam's own shape: one topology, and you click each device
// to open its configuration page. The firewall, the access point and the
// extender each have their own settings, and the answers only make sense
// together. Same SSID and security on the extender as the access point, or
// nothing roams.

interface Field {
  id: string;
  device: string;
  label: string;
  help: string;
  options: string[];
  answer: string;
  why: string;
  trapWhen?: string;
  trap?: string;
}

const WPA_MODES = ['Open', 'WEP', 'WPA-Personal', 'WPA2-Personal', 'WPA2-Enterprise', 'WPA3-Personal', 'WPA3-Enterprise'];
const STANDARDS = [
  '802.11b (2.4 GHz, 11 Mbps)',
  '802.11g (2.4 GHz, 54 Mbps)',
  '802.11a (5 GHz, 54 Mbps)',
  '802.11n (2.4 and 5 GHz, Wi-Fi 4)',
  '802.11ac (5 GHz, Wi-Fi 5)',
  '802.11ax (2.4, 5 and 6 GHz, Wi-Fi 6 and 6E)',
];
const PASSPHRASES = [
  'Not used, credentials come from RADIUS',
  'password',
  'CompanyA2026',
  'Th3-Warehouse!Floor-2026',
];

const FIELDS: Field[] = [
  // ---------------------------------------------------------------- firewall
  {
    id: 'fw-guest',
    device: 'fw',
    label: 'Guest VLAN rule',
    help: 'Visitors need internet access, and nothing else',
    options: [
      'Choose',
      'Permit guest VLAN to the internet, deny guest VLAN to the corporate VLANs',
      'Permit guest VLAN to any destination',
      'Deny guest VLAN to the internet, permit it to the corporate VLANs',
      'No rule needed, the separate SSID handles it',
    ],
    answer: 'Permit guest VLAN to the internet, deny guest VLAN to the corporate VLANs',
    why: 'A guest network is only a guest network when something enforces the boundary. The SSID is a name, the VLAN is the separation, and the firewall rule is what actually stops guest traffic reaching the corporate side.',
    trapWhen: 'No rule needed, the separate SSID handles it',
    trap: 'A separate SSID with no rule behind it is cosmetic. Guests still route to everything the moment their traffic hits a router.',
  },
  {
    id: 'fw-mgmt',
    device: 'fw',
    label: 'Access point management access',
    help: 'Who should be able to reach the access point admin page',
    options: [
      'Choose',
      'Management VLAN only',
      'Any internal VLAN',
      'Any source, including the internet',
      'Guest VLAN only',
    ],
    answer: 'Management VLAN only',
    why: 'Admin interfaces belong on the management VLAN and nowhere else. Reaching an access point admin page from a user port, let alone from the internet, is how a wireless network becomes somebody else’s wireless network.',
    trapWhen: 'Any source, including the internet',
    trap: 'Exposing a device admin page to the internet is the single fastest way to lose the device. This one is never the answer, on any exam or any real network.',
  },
  // -------------------------------------------------------------------- WAP
  {
    id: 'ap-ssid',
    device: 'ap',
    label: 'SSID',
    help: 'The network name staff connect to',
    options: ['Choose', 'CORP-WIFI', 'linksys', 'CORP-WIFI-2G', 'default'],
    answer: 'CORP-WIFI',
    why: 'The ticket names the network CORP-WIFI. A vendor default like linksys advertises the hardware you are running to anybody in the parking lot, which is free reconnaissance.',
    trapWhen: 'CORP-WIFI-2G',
    trap: 'Splitting the bands into separate SSIDs is a home-router habit. It breaks band steering and makes users choose a band by hand, which they get wrong.',
  },
  {
    id: 'ap-standard',
    device: 'ap',
    label: 'Wireless mode (802.11 standard)',
    help: 'Warehouse floor with block walls, and the newest handhelds are Wi-Fi 6',
    options: ['Choose', ...STANDARDS],
    answer: '802.11ax (2.4, 5 and 6 GHz, Wi-Fi 6 and 6E)',
    why: 'The letters after 802.11 are generations, not options. b and g are 2.4 GHz only and ancient (11 and 54 Mbps). a is 5 GHz only and just as old. n was the first to do both bands. ac is 5 GHz only. ax, which is Wi-Fi 6, covers 2.4, 5 and 6 GHz and is the only choice here that serves both the range you need on the warehouse floor and the speed the new handhelds can use.',
    trapWhen: '802.11ac (5 GHz, Wi-Fi 5)',
    trap: 'ac is 5 GHz only. Pick it and every 2.4 GHz device on the floor, which is most of the older handhelds and the block-wall coverage, loses its network.',
  },
  {
    id: 'ap-channel',
    device: 'ap',
    label: '2.4 GHz channel',
    help: 'The site survey shows the tenant upstairs on channel 6 and the shop next door on channel 11',
    options: ['Choose', '1', '3', '6', '9', '11', 'Auto'],
    answer: '1',
    why: 'Only 1, 6 and 11 do not overlap in the 2.4 GHz band. Six and eleven are taken by the neighbours, so channel 1 is what is left. Anything in between, like 3 or 9, overlaps two networks at once and makes it worse for everybody.',
    trapWhen: '3',
    trap: 'Channel 3 looks like it splits the difference between 1 and 6. It actually overlaps both, so you interfere with two networks instead of zero.',
  },
  {
    id: 'ap-security',
    device: 'ap',
    label: 'Security type',
    help: 'The company runs a RADIUS server and wants each user signed in with their own domain credentials',
    options: ['Choose', ...WPA_MODES],
    answer: 'WPA3-Enterprise',
    why: 'Per-user domain credentials against a RADIUS server means Enterprise mode, which is 802.1X. Personal mode uses one shared passphrase that everybody knows and nobody can revoke. Of the two Enterprise options, WPA3 is current, so it is the strongest thing this access point offers.',
    trapWhen: 'WPA3-Personal',
    trap: 'Right generation, wrong mode. Personal means one pre-shared key for the whole building, so the day somebody leaves you are rotating that key on every device on site.',
  },
  {
    id: 'ap-pass',
    device: 'ap',
    label: 'Pre-shared key',
    help: 'What goes in this box given the security type you chose',
    options: ['Choose', ...PASSPHRASES],
    answer: 'Not used, credentials come from RADIUS',
    why: 'This is the field that catches people who picked Enterprise without understanding what it means. Enterprise mode has no pre-shared key at all. Each user authenticates as themselves against RADIUS, so the box stays empty and you point the access point at the RADIUS server instead.',
    trapWhen: 'Th3-Warehouse!Floor-2026',
    trap: 'It is a strong passphrase, and on Personal mode it would be the right answer. On Enterprise there is no pre-shared key to set.',
  },
  {
    id: 'ap-guest',
    device: 'ap',
    label: 'Guest SSID',
    help: 'Visitors need internet, and nothing else',
    options: [
      'Choose',
      'Separate SSID on its own VLAN, client isolation on',
      'Off',
      'Same SSID as staff, same VLAN',
      'Separate SSID, same VLAN as staff',
    ],
    answer: 'Separate SSID on its own VLAN, client isolation on',
    why: 'Its own VLAN keeps guests off the corporate subnet so the firewall rule has something to enforce, and client isolation stops one guest device reaching another on the same SSID.',
    trapWhen: 'Separate SSID, same VLAN as staff',
    trap: 'A different name on the same VLAN is cosmetic. Guests land in the same broadcast domain as staff and reach everything staff can reach.',
  },
  // --------------------------------------------------------------- extender
  {
    id: 'ext-ssid',
    device: 'ext',
    label: 'SSID',
    help: 'Staff walk from the office to the far end of the floor while on calls',
    options: ['Choose', 'CORP-WIFI', 'CORP-WIFI-EXT', 'CORP-EXTENDER', 'Hidden'],
    answer: 'CORP-WIFI',
    why: 'Roaming only works when both radios advertise the same SSID. Give the extender its own name and the client clings to the weak signal from the access point until it drops, because as far as it knows the extender is a different network entirely.',
    trapWhen: 'CORP-WIFI-EXT',
    trap: 'This is what consumer extenders do out of the box, and it is exactly why people have to reconnect by hand as they walk around a building.',
  },
  {
    id: 'ext-security',
    device: 'ext',
    label: 'Security type',
    help: 'Has to line up with the access point for a client to move between radios',
    options: ['Choose', ...WPA_MODES],
    answer: 'WPA3-Enterprise',
    why: 'Same SSID, same security. Mismatched security is a mismatched network, and a weaker extender hanging off a secured network is a door straight past everything the access point enforces.',
    trapWhen: 'WPA2-Personal',
    trap: 'Dropping to Personal on the extender for compatibility hands anybody within range a way onto the network without a domain account.',
  },
  {
    id: 'ext-channel',
    device: 'ext',
    label: 'Channel',
    help: 'The access point is on the channel you picked for it',
    options: ['Choose', 'Same as the access point', 'The next non-overlapping channel', 'Auto', 'Channel 11'],
    answer: 'Same as the access point',
    why: 'An extender repeats the same network, so it sits on the same channel as the access point it repeats. Put it elsewhere and clients cannot roam between the two cleanly.',
  },
  {
    id: 'ext-place',
    device: 'ext',
    label: 'Mounting location',
    help: 'The dead zone is at the far end of the warehouse floor',
    options: [
      'Choose',
      'Roughly halfway, where the access point signal is still strong',
      'In the dead zone itself',
      'Right beside the access point',
      'Outside on the loading dock',
    ],
    answer: 'Roughly halfway, where the access point signal is still strong',
    why: 'An extender can only rebroadcast what it receives. In the dead zone it repeats a weak signal, so you get coverage with unusable throughput. Beside the access point it covers ground that already had coverage.',
    trapWhen: 'In the dead zone itself',
    trap: 'The most common extender mistake there is. Coverage is not the same as usable signal, and repeating a bad signal only spreads a bad signal.',
  },
];

const DEVICE_NAME: Record<string, string> = {
  fw: 'Firewall: FW-EDGE',
  ap: 'Access Point: AP-OFFICE-1',
  ext: 'Extender: EXT-FLOOR-1',
};

export const WIRELESS_DIAGRAM: Diagram = {
  ratio: 2.1,
  minWidth: 820,
  zones: [
    { id: 'office', label: 'Office', x: 3, y: 26, w: 44, h: 66, tone: 'blue', labelAlign: 'left' },
    { id: 'floor', label: 'Warehouse floor', x: 53, y: 26, w: 44, h: 66, tone: 'sand', labelAlign: 'left' },
  ],
  nodes: [
    { id: 'net', label: 'Internet', icon: 'internet', x: 22, y: 11 },
    { id: 'fw', label: 'FW-EDGE', sub: 'firewall', icon: 'firewall', x: 22, y: 46, open: 'fw' },
    { id: 'ap', label: 'AP-OFFICE-1', sub: 'access point', icon: 'wap', x: 22, y: 76, open: 'ap' },
    { id: 'ext', label: 'EXT-FLOOR-1', sub: 'extender', icon: 'extender', x: 70, y: 58, open: 'ext' },
    { id: 'lap', label: 'Staff laptop', sub: 'dead zone', icon: 'laptop', x: 88, y: 82 },
  ],
  links: [
    { from: 'net', to: 'fw' },
    { from: 'fw', to: 'ap', label: 'wired' },
    { from: 'ap', to: 'ext', route: 'hv', label: 'wireless backhaul' },
    { from: 'ext', to: 'lap', route: 'hv' },
  ],
};

const SCENARIO = [
  'Company A has taken over a warehouse with an attached office. A firewall sits at the edge, one wireless access point is going into the office, and one extender is going in to cover the far end of the warehouse floor, which has no signal at all today.',
  'A site survey found two neighbouring networks in range. The tenant upstairs is on 2.4 GHz channel 6, and the shop next door is on channel 11.',
  'The company already runs a RADIUS server for domain authentication. Visitors need internet access while they are on site and nothing more. The newest warehouse handhelds are Wi-Fi 6, and older handhelds are 2.4 GHz only.',
  'Staff carry laptops between the office and the warehouse floor while on calls.',
];

const INSTRUCTIONS = [
  'Click each device on the diagram to open its configuration page. All three have settings to complete.',
  'Every setting has exactly one correct value for this site. The note under each one carries the requirement that decides it.',
  'The access point and the extender have to agree with each other, so configure the access point first.',
  'When all three devices are configured, click Submit.',
];

export function WirelessApDrill({ onBack }: { onBack: () => void }) {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<string[]>([]);
  const [showQ, setShowQ] = useState(true);
  const [graded, setGraded] = useState(false);

  const openWin = (id: string) => setOpen((prev) => (prev.includes(id) ? [...prev.filter((x) => x !== id), id] : [...prev, id]));
  const closeWin = (id: string) => setOpen((prev) => prev.filter((x) => x !== id));

  const results = useMemo(
    () => FIELDS.map((f) => ({ ...f, picked: picks[f.id] ?? '', ok: (picks[f.id] ?? '') === f.answer })),
    [picks],
  );
  const correct = results.filter((r) => r.ok).length;
  const doneCount = results.filter((r) => r.picked && r.picked !== 'Choose').length;

  const reset = () => {
    setPicks({});
    setGraded(false);
  };

  const insight = useMemo(() => {
    if (!graded) return '';
    const missed = results.filter((r) => !r.ok);
    if (!missed.length) {
      return 'Every setting right across all three devices, including the two that catch most people: there is no pre-shared key on Enterprise mode, and the extender has to carry the parent SSID rather than inventing its own. That is the wireless half of the exam handled.';
    }
    if (missed.some((m) => m.id === 'ap-security') && missed.some((m) => m.id === 'ap-pass')) {
      return 'Security type and pre-shared key went wrong together, which usually means Enterprise versus Personal has not clicked yet. Personal is one shared passphrase for everybody. Enterprise is each user authenticating as themselves against a RADIUS server, so there is no shared key to type. Whenever a scenario mentions RADIUS or domain credentials, it is telling you which one to pick.';
    }
    if (missed.some((m) => m.id === 'ap-standard')) {
      return 'The 802.11 letters are the thing to nail down. They are generations in a rough order: b then a then g then n then ac then ax. b and g are 2.4 GHz only, a and ac are 5 GHz only, n does both, and ax adds 6 GHz. Match the letter to the bands the site needs and the question answers itself.';
    }
    if (missed.every((m) => m.device === 'ext')) {
      return 'The access point is configured well and the extender is where it fell apart. The rule to burn in: an extender is not a second network. Same SSID, same security, same channel, and mounted where it still hears the access point clearly.';
    }
    return `${missed.length} setting${missed.length === 1 ? '' : 's'} to fix. Read the reason under each one, then reset and configure all three devices again from scratch.`;
  }, [graded, results]);

  return (
    <ExamShell
      title="Wireless Deployment Simulation"
      lead="One topology, three devices. Click each one and configure it for this site, neighbours and all."
      sectionLabel="Network Diagram for Company A Warehouse"
      onSubmit={() => setGraded(true)}
      submitLabel={graded ? 'Re-check' : 'Submit'}
      submitDisabled={doneCount < FIELDS.length && !graded}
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
            footNote="Reset All Answers clears every configuration page."
            onClose={() => setShowQ(false)}
          />
        )}
        <div className="wap-main">
          <ExamDiagram diagram={WIRELESS_DIAGRAM} openIds={open} onOpen={openWin} />
          <div className="wap-progress">
            {(['fw', 'ap', 'ext'] as const).map((dev) => {
              const fields = results.filter((f) => f.device === dev);
              const done = fields.filter((f) => f.picked).length;
              return (
                <button key={dev} className={done === fields.length ? 'wap-chip done' : 'wap-chip'} onClick={() => openWin(dev)}>
                  {DEVICE_NAME[dev]}
                  <span>
                    {done}/{fields.length} set
                  </span>
                </button>
              );
            })}
          </div>
          {doneCount < FIELDS.length && !graded && (
            <p className="swf-note">All three devices have to be fully configured before you can submit.</p>
          )}
        </div>

        {(['fw', 'ap', 'ext'] as const)
          .filter((d) => open.includes(d))
          .map((dev, i) => (
            <ExamWindow
              key={dev}
              name={DEVICE_NAME[dev]}
              x={200 + i * 60}
              y={130 + i * 40}
              width={620}
              z={40 + open.indexOf(dev)}
              onFocus={() => openWin(dev)}
              onClose={() => closeWin(dev)}
            >
              <div className="wap-panel-body">
                {results
                  .filter((f) => f.device === dev)
                  .map((f) => (
                    <div key={f.id} className={graded ? (f.ok ? 'wap-row ok' : 'wap-row bad') : 'wap-row'}>
                      <div className="wap-label">
                        <span className="wap-label-name">{f.label}</span>
                        <span className="wap-label-help">{f.help}</span>
                      </div>
                      <select
                        className="wap-select"
                        value={f.picked || 'Choose'}
                        onChange={(e) => setPicks((p) => ({ ...p, [f.id]: e.target.value }))}
                        aria-label={`${DEVICE_NAME[dev]} ${f.label}`}
                      >
                        {f.options.map((o) => (
                          <option key={o} value={o} disabled={o === 'Choose'}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
              </div>
            </ExamWindow>
          ))}
      </div>

      {graded && (
        <div className="csim-results">
          <ExamScore correct={correct} total={results.length} passLabel="Deployment accepted" failLabel="Deployment rejected" />
          {insight && (
            <div className="csim-insight">
              <span className="csim-insight-tag">What this run says</span>
              <p>{insight}</p>
            </div>
          )}
          <div className="csim-parts">
            {results.map((r) => (
              <div key={r.id} className={r.ok ? 'csim-part ok' : 'csim-part bad'}>
                <div className="csim-part-head">
                  <span className="csim-part-mark">{r.ok ? '✓' : '✕'}</span>
                  <span>
                    {DEVICE_NAME[r.device].split(':')[0]}, {r.label}: {r.answer}
                  </span>
                </div>
                <p className="csim-part-why">{r.why}</p>
                {!r.ok && r.trap && r.trapWhen === r.picked && (
                  <p className="csim-part-why">
                    <strong>You picked {r.picked}.</strong> {r.trap}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div className="csim-result-actions">
            <button className="csim-submit" onClick={reset}>
              Configure all three again
            </button>
          </div>
        </div>
      )}
    </ExamShell>
  );
}
