import type { QuizQuestion } from './quizData';

// The exam simulation bank. Separate from the practice quiz on purpose: these
// are written at full SY0-701 difficulty, with distractors that are genuinely
// defensible rather than obviously wrong.
//
// The real exam draws up to 90 questions in 90 minutes. A session here draws
// EXAM.questions at random from this bank, so the bank needs to be several
// times that size before a session stops repeating itself.
//
// SEED BANK. Target is 300 questions weighted to the real domain split:
//   1.0 12%  ->  36     2.0 22%  ->  66     3.0 18%  ->  54
//   4.0 28%  ->  84     5.0 20%  ->  60
// Ids are prefixed 'ex-' so they never collide with quizData.ts.

export const EXAM_BANK: QuizQuestion[] = [
  {
    id: 'ex-1-01',
    domain: '1.0',
    topic: 'control-types',
    objective: '1.1',
    question:
      'A company installs a badge reader on the server room door, posts a sign stating the area is restricted, and mounts a camera that records entries. Classify the SIGN.',
    choices: [
      'Operational, detective',
      'Physical, preventive',
      'Physical, deterrent',
      'Managerial, directive'],
    answer: 2,
    explanation:
      'The sign is a physical object and it only discourages, so physical plus deterrent. The badge reader is technical plus preventive, and the camera is physical plus detective. One scenario, three different controls, which is exactly how the exam builds these.',
  },
  {
    id: 'ex-1-02',
    domain: '1.0',
    topic: 'pki',
    objective: '1.4',
    question:
      'A web server presents a certificate. The browser needs to know whether that certificate has been revoked, without downloading a large file from the CA on every visit. Which mechanism is being described?',
    choices: [
      'Certificate pinning',
      'Certificate signing request',
      'Certificate Revocation List',
      'OCSP stapling'],
    answer: 3,
    explanation:
      'Stapling has the server attach a recent signed OCSP response to the handshake, so the client learns the status without contacting the CA itself. A CRL is the large downloaded file the question rules out. Pinning is about trusting a specific certificate, and a CSR is what you send to request one.',
  },
  {
    id: 'ex-2-01',
    domain: '2.0',
    topic: 'social-engineering',
    objective: '2.2',
    question:
      'An attacker compromises an industry news site that engineers at a target company read daily, and plants an exploit kit there. Which technique is this?',
    choices: [ 'Watering hole attack', 'Typosquatting', 'Pretexting','Whaling'],
    answer: 0,
    explanation:
      'Poisoning a site the victims already trust and visit is a watering hole. The attacker does not contact the victim at all, which is what separates it from phishing. Typosquatting would register a lookalike domain and wait for a typo.',
  },
  {
    id: 'ex-2-02',
    domain: '2.0',
    topic: 'network-attacks',
    objective: '2.4',
    question:
      'Users report being sent to a convincing fake login page even though they typed the correct domain name. The corporate resolver returns an attacker-controlled address for that domain. What happened?',
    choices: ['ARP poisoning', 'DNS poisoning', 'Session hijacking', 'Evil twin'],
    answer: 1,
    explanation:
      'The name resolved to the wrong address, so the attack is against DNS. ARP poisoning operates on the local segment with MAC addresses and would not change what the resolver returns. An evil twin is wireless.',
  },
  {
    id: 'ex-2-03',
    domain: '2.0',
    topic: 'vulnerability-types',
    objective: '2.3',
    question:
      'An application checks that a user is allowed to open a file, and then opens it. An attacker swaps the file for a symbolic link in the gap between those two steps. What class of flaw is this?',
    choices: [ 'Memory injection','Buffer overflow', 'Race condition', 'Directory traversal'],
    answer: 2,
    explanation:
      'A gap between checking and using is a race condition, specifically TOCTOU, time of check to time of use. Directory traversal would use path notation to escape a directory, and a buffer overflow would write past the end of allocated memory.',
  },
  {
    id: 'ex-3-01',
    domain: '3.0',
    topic: 'security-zones',
    objective: '3.2',
    question:
      'A company hosts a public web server that must be reachable from the internet but must never initiate connections into the internal LAN. Where does it belong?',
    choices: [
      'On the guest wireless network',
      'Directly on the internet with a host firewall',
      'On the internal LAN with port forwarding',
      'In a screened subnet'],
    answer: 3,
    explanation:
      'A screened subnet, the term that replaced DMZ, exists exactly for this: reachable from outside, isolated from inside. Port forwarding to an internal host puts the attacker inside the LAN the moment the server falls.',
  },
  {
    id: 'ex-3-02',
    domain: '3.0',
    topic: 'resilience',
    objective: '3.4',
    question:
      'An organization wants to validate its disaster recovery plan without disrupting production or committing significant staff time. Which test fits?',
    choices: [ 'Tabletop exercise', 'Parallel processing test', 'Full interruption test','Failover test'],
    answer: 0,
    explanation:
      'A tabletop is a discussion. People walk through the plan in a room, nothing technical moves, so there is no production risk and the cost is low. A full interruption test is the opposite end: most realistic, most disruptive.',
  },
  {
    id: 'ex-4-01',
    domain: '4.0',
    topic: 'vulnerability-management',
    objective: '4.3',
    question:
      'A vulnerability scanner reports a critical finding on a server. Investigation shows the affected service is not installed at all. How should this be recorded?',
    choices: ['True positive', 'False positive', 'False negative', 'True negative'],
    answer: 1,
    explanation:
      'The scanner alarmed on something that is not there, so it is a false positive. A false negative is the dangerous one: a real vulnerability the scan missed. Credentialed scans reduce false positives because the scanner can check versions directly instead of guessing from a banner.',
  },
  {
    id: 'ex-4-02',
    domain: '4.0',
    topic: 'incident-response',
    objective: '4.8',
    question:
      'Malware is confirmed on twelve workstations and is spreading over the network. Which action comes next?',
    choices: [
      'Restore the machines from last night\'s backups',
      'Reimage all twelve machines immediately',
      'Isolate the affected machines from the network',
      'Write the lessons learned report'],
    answer: 2,
    explanation:
      'Containment comes before eradication, every time. Stop the spread first. Reimaging is eradication and restoring is recovery, and both come later. Doing them first also destroys the evidence you would need to work out how it started.',
  },
  {
    id: 'ex-4-03',
    domain: '4.0',
    topic: 'forensics',
    objective: '4.9',
    question:
      'An investigator documents every person who handled a seized drive, with dates, times, and signatures. What does this establish?',
    choices: [ 'Non-repudiation', 'Due diligence','Legal hold', 'Chain of custody'],
    answer: 3,
    explanation:
      'An unbroken record of who had the evidence and when is the chain of custody, and a gap in it can make the evidence inadmissible. A legal hold is the earlier instruction to stop destroying relevant data.',
  },
  {
    id: 'ex-5-01',
    domain: '5.0',
    topic: 'risk-management',
    objective: '5.2',
    question:
      'A company buys cyber insurance to cover losses from a breach it cannot economically prevent. Which risk strategy is this?',
    choices: [ 'Risk transference', 'Risk acceptance','Risk avoidance', 'Risk mitigation'],
    answer: 0,
    explanation:
      'Insurance moves the financial impact to someone else, which is transference. Note that it does not remove the risk: the breach can still happen, and reputational damage does not transfer. Avoidance would mean not doing the risky activity at all.',
  },
  {
    id: 'ex-5-02',
    domain: '5.0',
    topic: 'compliance-privacy',
    objective: '5.4',
    question:
      'Under privacy regulation, which party determines the purposes and means of processing personal data?',
    choices: ['Data processor', 'Data controller', 'Data custodian', 'Data subject'],
    answer: 1,
    explanation:
      'The controller decides why and how data gets processed. The processor only acts on the controller\'s instructions, which is usually the vendor. The data subject is the person the data is about, and the custodian is the technical caretaker inside the organization.',
  },
];
