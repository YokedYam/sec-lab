// Shared types + helpers for the study modes (Quiz, Flashcards, Drills, PBQ).
// Topic ids below match the explainer cards in topics.ts, so any card, question,
// or PBQ can deep-link a learner straight to the write-up and its lecture video.

export type TopicId =
  // 1.0 General Security Concepts
  | 'control-types'
  | 'cia-triad'
  | 'aaa'
  | 'zero-trust'
  | 'change-management'
  | 'pki'
  | 'symmetric-asymmetric'
  | 'hashing'
  | 'digital-signatures'
  | 'obfuscation'
  // 2.0 Threats, Vulnerabilities, and Mitigations
  | 'threat-actors'
  | 'social-engineering'
  | 'malware'
  | 'password-attacks'
  | 'web-attacks'
  | 'wireless-attacks'
  | 'network-attacks'
  | 'vulnerability-types'
  | 'mitigations'
  // 3.0 Security Architecture
  | 'cloud-models'
  | 'security-zones'
  | 'firewalls'
  | 'ids-ips'
  | 'vpn-tunneling'
  | 'data-states'
  | 'data-protection'
  | 'resilience'
  | 'backups'
  // 4.0 Security Operations
  | 'hardening'
  | 'wireless-security'
  | 'mobile-security'
  | 'application-security'
  | 'asset-management'
  | 'automation'
  | 'vulnerability-management'
  | 'siem-soar'
  | 'email-security'
  | 'endpoint-security'
  | 'access-control-models'
  | 'authentication'
  | 'federation-sso'
  | 'incident-response'
  | 'forensics'
  | 'secure-protocols'
  // 5.0 Security Program Management
  | 'governance'
  | 'risk-management'
  | 'third-party-risk'
  | 'compliance-privacy'
  | 'audits-pentest'
  | 'security-awareness';

export type DomainId = '1.0' | '2.0' | '3.0' | '4.0' | '5.0';

export interface DomainMeta {
  id: DomainId;
  name: string;
  short: string;
  weight: number; // exam weight %
  color: string;
}

// SY0-701 domain weights (CompTIA, exam released November 2023).
// SY0-801 is expected around late 2026 and will renumber these. When it lands,
// change this table and the domain tag on each question, not the components.
export const DOMAINS: DomainMeta[] = [
  { id: '1.0', name: 'General Security Concepts', short: 'Concepts', weight: 12, color: '#e0566d' },
  { id: '2.0', name: 'Threats, Vulnerabilities, and Mitigations', short: 'Threats', weight: 22, color: '#c7102e' },
  { id: '3.0', name: 'Security Architecture', short: 'Architecture', weight: 18, color: '#f0883e' },
  { id: '4.0', name: 'Security Operations', short: 'Operations', weight: 28, color: '#d94f8a' },
  { id: '5.0', name: 'Security Program Management', short: 'Program', weight: 20, color: '#a06cd5' },
];

export const domainName = (id: DomainId): string => DOMAINS.find((d) => d.id === id)?.name ?? id;
export const domainShort = (id: DomainId): string => DOMAINS.find((d) => d.id === id)?.short ?? id;
export const domainColor = (id: DomainId): string =>
  DOMAINS.find((d) => d.id === id)?.color ?? '#c7102e';
export const domainWeight = (id: DomainId): number =>
  DOMAINS.find((d) => d.id === id)?.weight ?? 0;

// ---------- exam facts ----------

// The real SY0-701: up to 90 questions in 90 minutes, scaled 100 to 900,
// pass at 750. That scale is not a percentage, so a raw percent cannot be
// converted into a scaled score. The sim reports raw correct answers and
// treats roughly 83 percent as the pass line, and it says so on screen.
export const EXAM = {
  code: 'SY0-701',
  questions: 90,
  minutes: 90,
  scaledPass: 750,
  scaledMax: 900,
  passRatio: 0.83,
} as const;

// ---------- risk math (replaces the Net+ subnet math) ----------

export interface RiskFacts {
  av: number; // asset value
  ef: number; // exposure factor, 0 to 1
  aro: number; // annualized rate of occurrence
  sle: number; // single loss expectancy
  ale: number; // annualized loss expectancy
}

export function riskFacts(av: number, ef: number, aro: number): RiskFacts {
  const sle = av * ef;
  return { av, ef, aro, sle, ale: sle * aro };
}

export type RiskField = 'sle' | 'ale' | 'aro' | 'ef' | 'av';

export const RISK_FORMULAS: { field: RiskField; label: string; formula: string; plain: string }[] = [
  {
    field: 'sle',
    label: 'Single Loss Expectancy',
    formula: 'SLE = AV x EF',
    plain: 'What one incident costs you. Asset value times the slice of it you lose.',
  },
  {
    field: 'ale',
    label: 'Annualized Loss Expectancy',
    formula: 'ALE = SLE x ARO',
    plain: 'What a year of those incidents costs you. One incident times how often it happens.',
  },
  {
    field: 'aro',
    label: 'Annualized Rate of Occurrence',
    formula: 'ARO = ALE / SLE',
    plain: 'How many times a year you expect it. Once every four years is 0.25, not 4.',
  },
  {
    field: 'ef',
    label: 'Exposure Factor',
    formula: 'EF = SLE / AV',
    plain: 'The share of the asset that one incident destroys. A total loss is 1.0.',
  },
];

// Recovery and reliability metrics. The exam tests these as a confusable set,
// so they live together on purpose.
export const RECOVERY_METRICS: { abbr: string; full: string; plain: string; trap: string }[] = [
  {
    abbr: 'RTO',
    full: 'Recovery Time Objective',
    plain: 'How long you are allowed to be down before it really hurts.',
    trap: 'It is about the TIME to restore, not about how much data you lose.',
  },
  {
    abbr: 'RPO',
    full: 'Recovery Point Objective',
    plain: 'How much data you can afford to lose, counting backwards from the outage.',
    trap: 'It sets your backup frequency. Hourly backups means an RPO of one hour.',
  },
  {
    abbr: 'MTTR',
    full: 'Mean Time To Repair',
    plain: 'The average time it actually takes to fix the thing once it breaks.',
    trap: 'Measured, not chosen. RTO is the target you set, MTTR is the reality you observe.',
  },
  {
    abbr: 'MTBF',
    full: 'Mean Time Between Failures',
    plain: 'The average run time between breakdowns on a system you repair.',
    trap: 'MTBF is for things you fix. MTTF is for things you throw away and replace.',
  },
];

// ---------- loose answer compare ----------

export const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const sameText = (a: string, b: string): boolean => norm(a) === norm(b);

export const sameNum = (a: string, b: number, tolerance = 0.005): boolean => {
  const n = parseFloat(a.replace(/[$, ]/g, ''));
  if (Number.isNaN(n)) return false;
  const scale = Math.max(1, Math.abs(b));
  return Math.abs(n - b) <= tolerance * scale;
};

export const money = (n: number): string =>
  '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
