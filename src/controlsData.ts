// Objective 1.1, the 4x6 grid.
//
// Every control has TWO answers: what it is made of (category) and what it does
// (function). The exam gives you a control and asks for one axis or the other,
// and the wrong answer is almost always the plausible neighbour. So this drill
// makes you place both axes on the same control, which is the only way the grid
// actually sticks.

export type ControlCategory = 'technical' | 'managerial' | 'operational' | 'physical';
export type ControlFunction =
  | 'preventive'
  | 'deterrent'
  | 'detective'
  | 'corrective'
  | 'compensating'
  | 'directive';

export const CATEGORIES: { id: ControlCategory; name: string; tell: string }[] = [
  {
    id: 'technical',
    name: 'Technical',
    tell: 'A system enforces it. Software, hardware, configuration. No human in the loop.',
  },
  {
    id: 'managerial',
    name: 'Managerial',
    tell: 'Paperwork and decisions. Policies, risk assessments, planning, approvals.',
  },
  {
    id: 'operational',
    name: 'Operational',
    tell: 'People carrying out the work. Training, guards, awareness, day-to-day process.',
  },
  {
    id: 'physical',
    name: 'Physical',
    tell: 'You could touch it. Locks, fences, badges, bollards, cameras as objects.',
  },
];

export const FUNCTIONS: { id: ControlFunction; name: string; tell: string }[] = [
  { id: 'preventive', name: 'Preventive', tell: 'Stops it happening at all. Blocks the action.' },
  { id: 'deterrent', name: 'Deterrent', tell: 'Discourages the attempt. Does not actually block anyone determined.' },
  { id: 'detective', name: 'Detective', tell: 'Finds it, during or after. Does not stop it.' },
  { id: 'corrective', name: 'Corrective', tell: 'Fixes the damage after the fact. Restores.' },
  { id: 'compensating', name: 'Compensating', tell: 'The backup control you use when the real one is not possible yet.' },
  { id: 'directive', name: 'Directive', tell: 'Tells people what they are supposed to do. Points the behaviour.' },
];

export interface ControlItem {
  id: string;
  text: string;
  category: ControlCategory;
  function: ControlFunction;
  why: string;
  trap?: string; // the neighbour people pick instead
}

export const CONTROLS: ControlItem[] = [
  {
    id: 'c-firewall',
    text: 'A firewall rule that drops inbound traffic on unused ports',
    category: 'technical',
    function: 'preventive',
    why: 'A system config that blocks the action outright.',
  },
  {
    id: 'c-warning-sign',
    text: 'A sign at the fence reading "Warning: guard dogs on patrol"',
    category: 'physical',
    function: 'deterrent',
    why: 'A physical object that only discourages. It stops nobody who ignores it.',
    trap: 'Not preventive. A sign cannot actually block entry.',
  },
  {
    id: 'c-siem-alert',
    text: 'A SIEM correlation rule that alerts on repeated failed logins',
    category: 'technical',
    function: 'detective',
    why: 'Software that finds the event. Alerting does not block anything.',
  },
  {
    id: 'c-backup-restore',
    text: 'Restoring a file server from last night\'s backup after ransomware',
    category: 'technical',
    function: 'corrective',
    why: 'The damage already happened. This puts things back.',
  },
  {
    id: 'c-aup',
    text: 'An acceptable use policy every employee signs at hire',
    category: 'managerial',
    function: 'directive',
    why: 'A document that tells people what they are expected to do.',
    trap: 'Directive, not preventive. A signature does not stop misuse, it defines it.',
  },
  {
    id: 'c-security-training',
    text: 'Quarterly phishing awareness training for all staff',
    category: 'operational',
    function: 'preventive',
    why: 'People-driven, and the point is to stop the click before it happens.',
    trap: 'Operational, not managerial. Writing the training plan is managerial; running it with people is operational.',
  },
  {
    id: 'c-bollards',
    text: 'Concrete bollards outside the lobby doors',
    category: 'physical',
    function: 'preventive',
    why: 'A physical object that genuinely stops a vehicle. Not merely discouraging.',
  },
  {
    id: 'c-guard',
    text: 'A security guard checking badges at reception',
    category: 'operational',
    function: 'preventive',
    why: 'A person carrying out the control. People make it operational, not physical.',
    trap: 'The guard is operational. The badge reader is technical. The turnstile is physical.',
  },
  {
    id: 'c-risk-assessment',
    text: 'An annual risk assessment presented to the board',
    category: 'managerial',
    function: 'directive',
    why: 'Administrative planning work that shapes what the organization does next.',
  },
  {
    id: 'c-mfa',
    text: 'Multifactor authentication required on all remote logins',
    category: 'technical',
    function: 'preventive',
    why: 'A system control that blocks the login without the second factor.',
  },
  {
    id: 'c-cctv-review',
    text: 'Reviewing camera footage after a theft is reported',
    category: 'physical',
    function: 'detective',
    why: 'The camera is a physical object, and the review finds what already happened.',
    trap: 'A visible camera can be deterrent; footage review after the fact is detective. The question wording decides it.',
  },
  {
    id: 'c-segmentation',
    text: 'Isolating legacy medical devices on their own VLAN because they cannot be patched',
    category: 'technical',
    function: 'compensating',
    why: 'The real fix, patching, is impossible. Segmentation stands in for it.',
    trap: 'Compensating is the giveaway whenever a scenario says the proper control cannot be applied.',
  },
  {
    id: 'c-onboarding-checklist',
    text: 'A documented offboarding checklist HR follows when someone leaves',
    category: 'operational',
    function: 'directive',
    why: 'Day-to-day process run by people, telling them the steps.',
  },
  {
    id: 'c-ips',
    text: 'An intrusion prevention system dropping known exploit traffic inline',
    category: 'technical',
    function: 'preventive',
    why: 'Inline blocking by a system. Prevention, not detection.',
  },
  {
    id: 'c-ir-plan',
    text: 'A written incident response plan naming who declares an incident',
    category: 'managerial',
    function: 'directive',
    why: 'Planning documentation that directs behaviour.',
  },
  {
    id: 'c-mantrap',
    text: 'An access control vestibule that admits one person at a time',
    category: 'physical',
    function: 'preventive',
    why: 'A physical structure that actually stops tailgating.',
  },
  {
    id: 'c-fire-suppression',
    text: 'A clean-agent fire suppression system in the server room',
    category: 'physical',
    function: 'corrective',
    why: 'Physical, and it acts after ignition to limit the damage.',
  },
  {
    id: 'c-log-review',
    text: 'A weekly manual review of privileged account activity',
    category: 'operational',
    function: 'detective',
    why: 'A person doing recurring work that finds problems after they occur.',
  },
  {
    id: 'c-lighting',
    text: 'Floodlights covering the parking lot at night',
    category: 'physical',
    function: 'deterrent',
    why: 'Physical, and its whole job is to discourage rather than block.',
  },
  {
    id: 'c-legal-hold',
    text: 'Placing accounts under legal hold when litigation is expected',
    category: 'managerial',
    function: 'directive',
    why: 'An administrative decision that dictates how data must be handled.',
  },
  {
    id: 'c-manual-review-no-dlp',
    text: 'A manager manually approving every outbound file transfer while DLP licensing is procured',
    category: 'operational',
    function: 'compensating',
    why: 'A person filling the gap left by a control that is not in place yet.',
  },
  {
    id: 'c-antivirus-quarantine',
    text: 'Endpoint antivirus quarantining an infected file it already allowed to write',
    category: 'technical',
    function: 'corrective',
    why: 'The file landed, so the control is cleaning up rather than preventing.',
    trap: 'Blocking the download is preventive. Quarantining after it wrote to disk is corrective.',
  },
  {
    id: 'c-background-check',
    text: 'Pre-employment background screening',
    category: 'managerial',
    function: 'preventive',
    why: 'An administrative process that keeps the wrong hire out before they ever have access.',
  },
  {
    id: 'c-banner',
    text: 'A login banner warning that all activity is monitored',
    category: 'technical',
    function: 'deterrent',
    why: 'Delivered by the system, and it only discourages. Anyone can still log in.',
    trap: 'Technical because software shows it. Deterrent because it blocks nothing.',
  },
];

// The two-axis answer is what makes this hard, so track both.
export const gridKey = (c: ControlItem): string => `${c.category}/${c.function}`;
