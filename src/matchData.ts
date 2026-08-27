// Concise term and definition pairs for the Matching mini game. Tiles need
// short text on both sides, so these are tighter than the flashcard backs.
// The content test scans every string here for em dashes. Straight quotes only.

import type { DomainId } from './study';

export interface MatchPair {
  term: string;
  def: string;
}

export interface MatchSet {
  id: string;
  name: string;
  domain: DomainId;
  color: string;
  blurb: string;
  pairs: MatchPair[];
}

// How many pairs make up one round. Small enough to finish in a sitting,
// big enough that you cannot solve it by elimination.
export const ROUND_PAIRS = 6;

export const MATCH_SETS: MatchSet[] = [
  {
    id: 'secure-ports',
    name: 'Secure protocol swaps',
    domain: '4.0',
    color: '#c7102e',
    blurb: 'The insecure protocol and the port you move it to. Objective 4.5.',
    pairs: [
      { term: 'Telnet 23', def: 'SSH 22' },
      { term: 'FTP 21', def: 'SFTP 22' },
      { term: 'HTTP 80', def: 'HTTPS 443' },
      { term: 'IMAP 143', def: 'IMAPS 993' },
      { term: 'POP3 110', def: 'POP3S 995' },
      { term: 'LDAP 389', def: 'LDAPS 636' },
      { term: 'SMTP 25', def: 'Submission 587' },
      { term: 'SNMPv2c 161', def: 'SNMPv3 161' },
    ],
  },
  {
    id: 'attacks',
    name: 'Attack recognition',
    domain: '2.0',
    color: '#e81f3f',
    blurb: 'The one-line tell for each attack. Objective 2.4.',
    pairs: [
      { term: 'Password spraying', def: 'One common password, thousands of accounts' },
      { term: 'Credential stuffing', def: 'Replayed pairs from an old breach' },
      { term: 'Evil twin', def: 'Cloned SSID luring your clients' },
      { term: 'Watering hole', def: 'Poison a site the victims already trust' },
      { term: 'On-path', def: 'Attacker sits between the two parties' },
      { term: 'Replay', def: 'Captured traffic sent again later' },
      { term: 'Typosquatting', def: 'Lookalike domain waiting on a typo' },
      { term: 'Race condition', def: 'Gap between the check and the use' },
    ],
  },
  {
    id: 'controls',
    name: 'Control functions',
    domain: '1.0',
    color: '#f0883e',
    blurb: 'Match the example to what it actually does. Objective 1.1.',
    pairs: [
      { term: 'Firewall rule', def: 'Preventive' },
      { term: 'Warning sign', def: 'Deterrent' },
      { term: 'SIEM alert', def: 'Detective' },
      { term: 'Restore from backup', def: 'Corrective' },
      { term: 'VLAN for an unpatchable device', def: 'Compensating' },
      { term: 'Acceptable use policy', def: 'Directive' },
    ],
  },
  {
    id: 'risk',
    name: 'Risk and program terms',
    domain: '5.0',
    color: '#a06cd5',
    blurb: 'The vocabulary Domain 5 keeps circling back to.',
    pairs: [
      { term: 'SLE', def: 'AV x EF' },
      { term: 'ALE', def: 'SLE x ARO' },
      { term: 'RTO', def: 'How long you can be down' },
      { term: 'RPO', def: 'How much data you can lose' },
      { term: 'MTTR', def: 'Average time to fix it' },
      { term: 'MTBF', def: 'Average run time between failures' },
      { term: 'Transference', def: 'Buy insurance' },
      { term: 'Avoidance', def: 'Stop doing the activity' },
    ],
  },
  {
    id: 'iam',
    name: 'Identity and access',
    domain: '4.0',
    color: '#d94f8a',
    blurb: 'Access models and authentication terms. Objective 4.6.',
    pairs: [
      { term: 'RBAC', def: 'Permissions follow your job role' },
      { term: 'ABAC', def: 'Time, device, and location decide' },
      { term: 'DAC', def: 'The file owner grants access' },
      { term: 'MAC', def: 'Labels and clearances, no exceptions' },
      { term: 'SAML', def: 'Federated SSO for web apps' },
      { term: 'OAuth', def: 'Delegated authorization, not authentication' },
      { term: 'Kerberos', def: 'Ticket-based auth on TCP 88' },
      { term: 'PAM', def: 'Just-in-time privileged access' },
    ],
  },
];
