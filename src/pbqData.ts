import type { DomainId, TopicId } from './study';

// Performance-Based Questions.
//
// The Net+ version of this file had a `subnet` kind. Security+ PBQs do not ask
// you to carve a /26, so that is gone. What SY0-701 actually puts in front of
// you is: read this evidence and name the attack, sort these into buckets,
// order these steps, build these firewall rules, place these devices in the
// right zone. Those map onto the kinds below.
//
// Everything is graded deterministically in the browser, with per-item feedback.

interface PbqBase {
  id: string;
  title: string;
  domain: DomainId;
  objective?: string;
  scenario: string;
  instruction: string;
  topics?: TopicId[]; // lecture links suggested after grading
  ai?: boolean;
}

export interface MatchPbq extends PbqBase {
  kind: 'match';
  options: string[];
  prompts: { id: string; text: string; correct: string; why: string }[];
}

export interface CategorizePbq extends PbqBase {
  kind: 'categorize';
  buckets: string[];
  items: { id: string; text: string; bucket: string; why: string }[];
}

export interface OrderPbq extends PbqBase {
  kind: 'order';
  items: { id: string; text: string }[]; // stored in CORRECT order
}

// Type the answer from memory, with no options to recognize.
export interface RecallPbq extends PbqBase {
  kind: 'recall';
  prompts: { id: string; text: string; accept: string[]; why: string }[];
}

// Write the explanation in your own words. Graded on whether each key point is
// covered, then a model answer is revealed for self-comparison.
export interface TeachbackPbq extends PbqBase {
  kind: 'teachback';
  points: { id: string; text: string; keywords: string[] }[];
  model: string;
}

export type Pbq = MatchPbq | CategorizePbq | OrderPbq | RecallPbq | TeachbackPbq;

export const PBQS: Pbq[] = [
  {
    id: 'pbq-attack-id',
    kind: 'match',
    title: 'Name the attack from the evidence',
    domain: '2.0',
    objective: '2.4',
    scenario:
      'You are the analyst on shift. Each line below is a real observation from a different incident this month. Identify what you are looking at.',
    instruction: 'Pick the attack that matches each piece of evidence.',
    topics: ['password-attacks', 'network-attacks', 'wireless-attacks', 'web-attacks'],
    options: [
      'Password spraying',
      'Credential stuffing',
      'On-path attack',
      'Evil twin',
      'SQL injection',
      'Cross-site scripting',
      'DNS poisoning',
      'Replay attack',
    ],
    prompts: [
      {
        id: 'a1',
        text: 'One failed login against each of 3,000 accounts in four hours, all with the same password. No lockouts triggered.',
        correct: 'Password spraying',
        why: 'Wide and shallow, deliberately staying under the lockout threshold.',
      },
      {
        id: 'a2',
        text: 'Web server logs show a query string containing \' OR 1=1 -- and the response returned every row in the users table.',
        correct: 'SQL injection',
        why: 'User input was executed as part of the database command. The fix is parameterized queries.',
      },
      {
        id: 'a3',
        text: 'A wireless scan finds a second access point broadcasting the corporate SSID from an unknown MAC, and lobby users report intercepted traffic.',
        correct: 'Evil twin',
        why: 'A cloned SSID luring clients. A rogue AP would be unauthorized but would not impersonate.',
      },
      {
        id: 'a4',
        text: 'Users typed the correct domain but landed on a fake login page. The internal resolver returns an attacker-owned address for that name.',
        correct: 'DNS poisoning',
        why: 'The name resolved wrong, so the attack is against name resolution rather than the local segment.',
      },
      {
        id: 'a5',
        text: 'A stored comment on a support page causes every later visitor to send their session cookie to an external server.',
        correct: 'Cross-site scripting',
        why: 'Injected script executing in other users\' browsers. Output encoding and CSP are the fix.',
      },
      {
        id: 'a6',
        text: 'Successful logins came from valid email and password pairs that also appear in a dump from an unrelated retailer breach last year.',
        correct: 'Credential stuffing',
        why: 'Real pairs replayed elsewhere. It only works because of password reuse.',
      },
    ],
  },
  {
    id: 'pbq-control-sort',
    kind: 'categorize',
    title: 'Sort the controls by function',
    domain: '1.0',
    objective: '1.1',
    scenario:
      'A security assessment lists the controls below. Your report has to classify each one by what it DOES, not what it is made of.',
    instruction: 'Drop each control into the function it performs.',
    topics: ['control-types'],
    buckets: ['Preventive', 'Deterrent', 'Detective', 'Corrective', 'Compensating'],
    items: [
      { id: 'c1', text: 'Firewall rule blocking inbound traffic on unused ports', bucket: 'Preventive', why: 'It stops the traffic from ever arriving.' },
      { id: 'c2', text: 'Floodlights over the parking lot', bucket: 'Deterrent', why: 'Discourages, but blocks nobody who proceeds anyway.' },
      { id: 'c3', text: 'SIEM rule alerting on impossible travel', bucket: 'Detective', why: 'Finds it after the fact. Alerting is not blocking.' },
      { id: 'c4', text: 'Restoring a server from last night\'s backup', bucket: 'Corrective', why: 'The damage already happened. This repairs it.' },
      { id: 'c5', text: 'Isolating an unpatchable medical device on its own VLAN', bucket: 'Compensating', why: 'The real control, patching, is impossible, so something stands in for it.' },
      { id: 'c6', text: 'Access control vestibule admitting one person at a time', bucket: 'Preventive', why: 'Physically stops tailgating rather than discouraging it.' },
      { id: 'c7', text: 'Weekly manual review of privileged account activity', bucket: 'Detective', why: 'Recurring review that surfaces problems after they occur.' },
      { id: 'c8', text: 'A manager approving every outbound transfer while DLP licensing is procured', bucket: 'Compensating', why: 'A person filling the gap left by a control that is not deployed yet.' },
    ],
  },
  {
    id: 'pbq-ir-order',
    kind: 'order',
    title: 'Run the incident response',
    domain: '4.0',
    objective: '4.8',
    scenario:
      'Ransomware is confirmed on several workstations and is still spreading. Put the response in the order CompTIA expects.',
    instruction: 'Arrange the phases from first to last.',
    topics: ['incident-response'],
    items: [
      { id: 'i1', text: 'Preparation: plan written, team named, tooling in place before anything happens' },
      { id: 'i2', text: 'Detection: alerts and reports identify that something is wrong' },
      { id: 'i3', text: 'Analysis: confirm it is real, work out scope and severity' },
      { id: 'i4', text: 'Containment: isolate affected hosts so it stops spreading' },
      { id: 'i5', text: 'Eradication: remove the malware and close the way in' },
      { id: 'i6', text: 'Recovery: restore systems and verify they are clean before returning them' },
      { id: 'i7', text: 'Lessons Learned: write up what happened and fix the process gaps' },
    ],
  },
  {
    id: 'pbq-volatility',
    kind: 'order',
    title: 'Order of volatility',
    domain: '4.0',
    objective: '4.9',
    scenario:
      'A compromised server is still running. You have one shot at collecting evidence properly, and some of it disappears the moment power is cut.',
    instruction: 'Order the sources from most volatile to least.',
    topics: ['forensics'],
    items: [
      { id: 'v1', text: 'CPU registers and cache' },
      { id: 'v2', text: 'RAM and running process list' },
      { id: 'v3', text: 'Temporary files and swap space' },
      { id: 'v4', text: 'Data on disk' },
      { id: 'v5', text: 'Remote logs and monitoring data' },
      { id: 'v6', text: 'Archived backups and printouts' },
    ],
  },
  {
    id: 'pbq-protocol-recall',
    kind: 'recall',
    title: 'Replace the insecure protocol',
    domain: '4.0',
    objective: '4.5',
    scenario:
      'A vulnerability scan of the server subnet lists the services below. For each one, name the secure replacement and its port. No multiple choice, type it.',
    instruction: 'Give the secure protocol and port, for example "SSH 22".',
    topics: ['secure-protocols'],
    prompts: [
      { id: 'p1', text: 'Telnet on TCP 23', accept: ['ssh 22', 'ssh port 22', 'secure shell 22', 'ssh tcp 22'], why: 'Telnet sends credentials in cleartext. SSH on 22 replaces it.' },
      { id: 'p2', text: 'LDAP on TCP 389', accept: ['ldaps 636', 'ldaps port 636', 'ldap over tls 636', 'secure ldap 636', 'ldaps tcp 636'], why: 'A cleartext LDAP bind exposes directory credentials. LDAPS on 636.' },
      { id: 'p3', text: 'IMAP on TCP 143', accept: ['imaps 993', 'imaps port 993', 'imap over tls 993', 'secure imap 993', 'imaps tcp 993'], why: '143 to 993 is one of the mail port swaps worth knowing cold.' },
      { id: 'p4', text: 'POP3 on TCP 110', accept: ['pop3s 995', 'pops 995', 'pop3s port 995', 'pop3 over tls 995', 'secure pop3 995'], why: '110 to 995, the other half of the mail pair.' },
      { id: 'p5', text: 'HTTP on TCP 80', accept: ['https 443', 'https port 443', 'http over tls 443', 'https tcp 443'], why: 'Plain HTTP exposes session cookies and form data on the path.' },
    ],
  },
  {
    id: 'pbq-risk-recall',
    kind: 'recall',
    title: 'Run the risk numbers',
    domain: '5.0',
    objective: '5.2',
    scenario:
      'A data centre holds equipment worth $200,000. A flood would destroy 30 percent of it, and the site floods roughly once every 10 years.',
    instruction: 'Work out each value. Numbers only, dollar signs optional.',
    topics: ['risk-management'],
    prompts: [
      { id: 'r1', text: 'Single Loss Expectancy (SLE)', accept: ['60000', '60,000', '$60000', '$60,000'], why: 'SLE = AV x EF = 200,000 x 0.30 = 60,000.' },
      { id: 'r2', text: 'Annualized Rate of Occurrence (ARO)', accept: ['0.1', '.1', '0.10'], why: 'Once every 10 years is 0.1 per year. Reading it as 10 is the classic miss.' },
      { id: 'r3', text: 'Annualized Loss Expectancy (ALE)', accept: ['6000', '6,000', '$6000', '$6,000'], why: 'ALE = SLE x ARO = 60,000 x 0.1 = 6,000.' },
      { id: 'r4', text: 'The most you should sensibly spend per year on a control that eliminates this risk', accept: ['6000', '6,000', '$6000', '$6,000'], why: 'Spending more per year than the ALE costs more than the risk itself. That comparison is the whole point of quantitative analysis.' },
    ],
  },
  {
    id: 'pbq-cia-teachback',
    kind: 'teachback',
    title: 'Explain least privilege to a non-technical manager',
    domain: '4.0',
    objective: '4.6',
    scenario:
      'A department head wants every member of their team given administrator rights "so they stop filing tickets." You have two minutes and no jargon.',
    instruction: 'Write how you would actually say it out loud. Hit the key points.',
    topics: ['access-control-models'],
    points: [
      { id: 't1', text: 'Define least privilege in plain words', keywords: ['minimum', 'least', 'only', 'need', 'job', 'required'] },
      { id: 't2', text: 'Say what goes wrong without it', keywords: ['malware', 'ransomware', 'attacker', 'compromise', 'spread', 'damage', 'breach'] },
      { id: 't3', text: 'Acknowledge the real friction they are complaining about', keywords: ['ticket', 'slow', 'friction', 'productivity', 'wait', 'annoying'] },
      { id: 't4', text: 'Offer a workable middle path', keywords: ['just in time', 'temporary', 'elevate', 'request', 'pam', 'specific', 'delegate'] },
    ],
    model:
      'Least privilege means an account gets exactly the access its job needs and nothing extra. The reason it matters is that malware runs with whatever rights the person who clicked has. If everyone on your team is an admin, one bad click stops being one broken laptop and starts being every server that person can reach. I get that filing tickets is slow, and that is a real problem worth fixing. The middle path is to delegate the specific tasks your team keeps waiting on, so they can do those directly, and use temporary elevation for the rare rest. They get faster, and we do not hand an attacker the keys to do it.',
  },
  {
    id: 'pbq-shared-resp',
    kind: 'categorize',
    title: 'Shared responsibility in the cloud',
    domain: '3.0',
    objective: '3.1',
    scenario:
      'Your organization runs workloads across IaaS, PaaS and SaaS. An auditor wants to know who owns each task.',
    instruction: 'Sort each task by who is responsible for it.',
    topics: ['cloud-models'],
    buckets: ['Always the customer', 'Always the provider', 'Depends on the service model'],
    items: [
      { id: 's1', text: 'Physical security of the data centre', bucket: 'Always the provider', why: 'You never get to touch their racks, so this never moves.' },
      { id: 's2', text: 'Classifying your own data', bucket: 'Always the customer', why: 'Only you know what your data is worth. This never transfers.' },
      { id: 's3', text: 'Managing user accounts and access', bucket: 'Always the customer', why: 'Identity and access management stays with you in every model.' },
      { id: 's4', text: 'Patching the guest operating system', bucket: 'Depends on the service model', why: 'Yours in IaaS, the provider\'s in PaaS and SaaS.' },
      { id: 's5', text: 'Securing the hypervisor', bucket: 'Always the provider', why: 'The virtualization layer is theirs in every public cloud model.' },
      { id: 's6', text: 'Application code vulnerabilities', bucket: 'Depends on the service model', why: 'Yours if you wrote it, in IaaS or PaaS. The provider\'s in SaaS.' },
      { id: 's7', text: 'Network controls and segmentation configuration', bucket: 'Depends on the service model', why: 'You configure a lot of it in IaaS and almost none of it in SaaS.' },
    ],
  },
];

export const pbqById = (id: string): Pbq | undefined => PBQS.find((p) => p.id === id);
