import type { DomainId, TopicId } from './study';

export type QuizDifficulty = 'easy' | 'medium';

export interface QuizQuestion {
  id: string;
  domain: DomainId;
  difficulty?: QuizDifficulty;
  topic: TopicId; // drives the lecture links shown on a miss
  objective?: string; // CompTIA objective number, e.g. "2.4"
  question: string;
  choices: string[];
  answer: number; // index into choices
  explanation: string;
  ai?: boolean; // true for questions generated at runtime by the AI button
}

type Draft = Omit<QuizQuestion, 'difficulty'>;

const asDifficulty =
  (difficulty: QuizDifficulty) =>
  (q: Draft): QuizQuestion => ({ difficulty, ...q });

// Easy mode is the warm-up bank: definitions and single-concept checks. Build
// recall here before the scenario pool.
export const EASY_QUIZ: QuizQuestion[] = (
  [
    {
      id: 'e-cia-1',
      domain: '1.0',
      topic: 'cia-triad',
      objective: '1.2',
      question: 'A ransomware attack encrypts a file server so staff cannot open their documents. Which part of the CIA triad was hit hardest?',
      choices: [ 'Availability', 'Non-repudiation','Confidentiality', 'Integrity'],
      answer: 0,
      explanation:
        'The files still exist and were not read by anyone, they just cannot be reached. That is availability. If the attacker had also copied the data out, confidentiality would be hit too, which is why double extortion is called that.',
    },
    {
      id: 'e-controls-1',
      domain: '1.0',
      topic: 'control-types',
      objective: '1.1',
      question: 'A sign on the fence reads "Warning: 24 hour video surveillance." What control function is the sign itself?',
      choices: ['Preventive', 'Deterrent', 'Detective', 'Corrective'],
      answer: 1,
      explanation:
        'A sign discourages, it does not stop anybody. That is deterrent. The camera behind it is detective, and neither one physically prevents entry. Watch for this split: one scenario often contains two different controls.',
    },
    {
      id: 'e-hash-1',
      domain: '1.0',
      topic: 'hashing',
      objective: '1.4',
      question: 'What security property does hashing a file provide?',
      choices: [ 'Authentication','Confidentiality', 'Integrity', 'Availability'],
      answer: 2,
      explanation:
        'A hash proves the file did not change. It does not hide anything, and anyone can compute it, so there is no confidentiality and no proof of identity. Add a private key and you get a digital signature, which adds authentication and non-repudiation.',
    },
    {
      id: 'e-sym-1',
      domain: '1.0',
      topic: 'symmetric-asymmetric',
      objective: '1.4',
      question: 'Why is symmetric encryption used for the bulk of the data in a TLS session?',
      choices: [
        'It does not require any key at all',
        'It provides non-repudiation',
        'It is the only kind that can be decrypted',
        'It is far faster than asymmetric encryption'],
      answer: 3,
      explanation:
        'Speed. Asymmetric encryption is slow, so TLS uses it only during the handshake to agree on a shared symmetric key, then switches to symmetric for the actual traffic. The trap answer is picking asymmetric because it sounds more secure.',
    },
    {
      id: 'e-mfa-1',
      domain: '4.0',
      topic: 'authentication',
      objective: '4.6',
      question: 'A user enters a password and then a code from an app on their phone. Which factors are in use?',
      choices: [
        'Something you know and something you have',
        'Something you know and something you are',
        'Something you have and somewhere you are',
        'Two instances of something you know'],
      answer: 0,
      explanation:
        'Password is something you know. The phone holding the app is something you have. Two different categories makes it real multifactor. A password plus a security question would be two of the same category, which is not MFA.',
    },
    {
      id: 'e-phish-1',
      domain: '2.0',
      topic: 'social-engineering',
      objective: '2.2',
      question: 'An attacker calls an employee pretending to be from the help desk and asks for their password. What is this called?',
      choices: ['Phishing', 'Vishing', 'Smishing', 'Whaling'],
      answer: 1,
      explanation:
        'Voice phishing is vishing. Email is phishing, SMS is smishing, and whaling is phishing aimed specifically at an executive. The delivery channel picks the word, except whaling, where the target picks it.',
    },
    {
      id: 'e-zero-day-1',
      domain: '2.0',
      topic: 'vulnerability-types',
      objective: '2.3',
      question: 'What makes a vulnerability a zero-day?',
      choices: [
        'It affects zero-trust architectures',
        'It scores 10.0 on CVSS',
        'No patch exists because the vendor does not yet know about it',
        'It can be exploited within zero days of discovery'],
      answer: 2,
      explanation:
        'Zero-day means the defender has had zero days to fix it, because there is no patch yet. Severity is a separate question. That is why compensating controls like segmentation matter so much for these.',
    },
    {
      id: 'e-ir-1',
      domain: '4.0',
      topic: 'incident-response',
      objective: '4.8',
      question: 'Put the CompTIA incident response phases in order.',
      choices: [
        'Preparation, Containment, Detection, Eradication, Recovery, Lessons Learned',
        'Detection, Analysis, Preparation, Recovery, Containment, Lessons Learned',
        'Detection, Preparation, Containment, Recovery, Eradication, Lessons Learned',
        'Preparation, Detection, Analysis, Containment, Eradication, Recovery, Lessons Learned'],
      answer: 3,
      explanation:
        'Preparation, Detection, Analysis, Containment, Eradication, Recovery, Lessons Learned. Two things trip people up: preparation comes before anything happens, and containment always comes before eradication. Stop the bleeding first, then remove the cause.',
    },
    {
      id: 'e-backup-1',
      domain: '3.0',
      topic: 'backups',
      objective: '3.4',
      question: 'Which backup type copies everything changed since the last FULL backup, and does not reset the archive bit?',
      choices: [ 'Differential', 'Snapshot','Full', 'Incremental'],
      answer: 0,
      explanation:
        'Differential grows every day because it always measures back to the last full. Restore needs only two sets: the full plus the latest differential. Incremental measures since the last backup of any kind, so it is fast to write and slow to restore.',
    },
    {
      id: 'e-least-priv-1',
      domain: '4.0',
      topic: 'access-control-models',
      objective: '4.6',
      question: 'A service account is created with only the read permission it needs on one folder. Which principle is this?',
      choices: ['Need to know', 'Least privilege', 'Separation of duties', 'Defense in depth'],
      answer: 1,
      explanation:
        'Trimming permissions to the minimum required is least privilege. Need to know is the closely related one about limiting which data you can see, not what actions you can take. Read the question for "do" versus "see".',
    },
    {
      id: 'e-tls-port-1',
      domain: '4.0',
      topic: 'secure-protocols',
      objective: '4.5',
      question: 'An audit finds LDAP running on TCP 389. What should it be changed to?',
      choices: [ 'LDAP on TCP 88', 'SLDAP on TCP 389','LDAPS on TCP 636', 'LDAPS on TCP 443'],
      answer: 2,
      explanation:
        '389 to 636 is one of the port swaps worth knowing cold. Plain LDAP binds send directory credentials in the clear, which on an Active Directory network means domain credentials.',
    },
    {
      id: 'e-ale-1',
      domain: '5.0',
      topic: 'risk-management',
      objective: '5.2',
      question: 'An asset is worth $50,000. A flood would destroy 40 percent of it, and floods happen about once every 5 years. What is the ALE?',
      choices: [ '$20,000', '$10,000', '$100,000','$4,000'],
      answer: 3,
      explanation:
        'SLE = AV x EF = 50,000 x 0.4 = 20,000. ARO = once every 5 years = 0.2. ALE = SLE x ARO = 20,000 x 0.2 = 4,000. The trap is reading "once every 5 years" as an ARO of 5 instead of 0.2.',
    },
  ] as Draft[]
).map(asDifficulty('easy'));

// Medium mode is the scenario bank. Best-answer questions in the shape the real
// exam uses: a short situation, four plausible options, one best fit.
export const MEDIUM_QUIZ: QuizQuestion[] = (
  [
    {
      id: 'm-nac-1',
      domain: '3.0',
      topic: 'data-protection',
      objective: '3.3',
      question:
        'An employee attaches a spreadsheet of customer records to a personal webmail message. The upload is blocked and a security alert is generated. Which control did this?',
      choices: [
        'Data Loss Prevention',
        'Intrusion Detection System',
        'Web Application Firewall',
        'Network Access Control'],
      answer: 0,
      explanation:
        'The device was already on the network and trusted. What got stopped was sensitive content leaving, which is DLP. NAC would have acted at connection time, before any of this. If the scenario says data was on its way OUT, think DLP.',
    },
    {
      id: 'm-compensating-1',
      domain: '1.0',
      topic: 'control-types',
      objective: '1.1',
      question:
        'A hospital runs an imaging system on an operating system the vendor no longer patches. The device cannot be replaced this year, so the team isolates it on its own VLAN with tightly restricted access. What kind of control is the isolation?',
      choices: [ 'Corrective', 'Compensating', 'Detective','Preventive'],
      answer: 1,
      explanation:
        'The proper control, patching, is impossible. Something else stands in for it. That is the definition of compensating. Whenever a scenario says the real fix cannot be applied and describes a workaround, compensating is almost always the answer.',
    },
    {
      id: 'm-spray-1',
      domain: '2.0',
      topic: 'password-attacks',
      objective: '2.4',
      question:
        'Authentication logs show a single failed login against each of about 3,000 accounts over four hours, all using the same password string. No account reached its lockout threshold. What is happening?',
      choices: [ 'Rainbow table attack','Credential stuffing', 'Password spraying', 'Brute force'],
      answer: 2,
      explanation:
        'One guess spread across many accounts, deliberately staying under lockout. That shape is password spraying. Credential stuffing would use different passwords per account, because it replays real pairs from a breach. Brute force hammers one account with many guesses.',
    },
    {
      id: 'm-csrf-1',
      domain: '2.0',
      topic: 'web-attacks',
      objective: '2.3',
      question:
        'A user is logged into their banking site. In another tab they open a malicious page, which silently submits a transfer request using the live banking session. Which mitigation directly addresses this?',
      choices: [
        'Parameterized database queries',
        'A stricter password complexity policy',
        'Output encoding on all user-supplied content',
        'An unpredictable anti-forgery token on state-changing requests'],
      answer: 3,
      explanation:
        'This is CSRF: the browser is tricked into sending an authenticated request. A per-session token the attacker cannot read or guess breaks it. Output encoding is the XSS fix and parameterized queries are the SQL injection fix, so both are the wrong attack.',
    },
    {
      id: 'm-mac-1',
      domain: '4.0',
      topic: 'access-control-models',
      objective: '4.6',
      question:
        'Files carry classification labels and users carry clearances. The system decides access by comparing them, and no administrator can grant an exception. Which access control model is in use?',
      choices: [
        'Mandatory Access Control',
        'Attribute-Based Access Control',
        'Discretionary Access Control',
        'Role-Based Access Control'],
      answer: 0,
      explanation:
        'Labels plus clearances, enforced by the system, with nobody able to override it. That is MAC, the model used in government and in SELinux. If the OWNER could grant access it would be DAC, and if job titles drove it, RBAC.',
    },
    {
      id: 'm-abac-1',
      domain: '4.0',
      topic: 'access-control-models',
      objective: '4.6',
      question:
        'A company grants access to a finance app only when the request comes from a managed device, on the corporate network, during business hours. Which model best describes this?',
      choices: [
        'Role-Based Access Control',
        'Attribute-Based Access Control',
        'Mandatory Access Control',
        'Rule-Based Access Control'],
      answer: 1,
      explanation:
        'Several attributes evaluated together at request time is ABAC. RBAC would grant purely on job function and ignore device, network and time. Rule-based is the close distractor, but ABAC is the one CompTIA wants when multiple attributes combine.',
    },
    {
      id: 'm-evil-twin-1',
      domain: '2.0',
      topic: 'wireless-attacks',
      objective: '2.4',
      question:
        'Visitors report connecting to the company guest network in the lobby, but their traffic is being intercepted. A wireless scan finds a second access point broadcasting the identical SSID from an unrecognized radio. What is this?',
      choices: [ 'Bluesnarfing','Rogue access point', 'Evil twin', 'War driving'],
      answer: 2,
      explanation:
        'The SSID is deliberately cloned to lure clients, which makes it an evil twin. A rogue AP is simply an unauthorized AP on your network, usually installed by a well-meaning employee, with no impersonation involved.',
    },
    {
      id: 'm-rpo-1',
      domain: '5.0',
      topic: 'risk-management',
      objective: '5.2',
      question:
        'After an outage, the business states it can tolerate losing no more than 30 minutes of transactions. Which metric does this define, and what should change?',
      choices: [
        'MTTR, so hire more staff',
        'MTBF, so replace the hardware',
        'RTO, so move to a hot site',
        'RPO, so increase backup or replication frequency'],
      answer: 3,
      explanation:
        'Tolerable data loss is RPO, and the lever that moves it is how often you capture data. RTO would be about how long you can be down, and would push you toward a hot site. MTTR and MTBF are measured, not chosen.',
    },
    {
      id: 'm-agreement-1',
      domain: '5.0',
      topic: 'third-party-risk',
      objective: '5.3',
      question:
        'A vendor contract needs to guarantee 99.9 percent uptime with financial penalties if the vendor misses it. Which document carries that?',
      choices: [
        'SLA, Service Level Agreement',
        'NDA, Non-Disclosure Agreement',
        'BPA, Business Partners Agreement',
        'MOU, Memorandum of Understanding'],
      answer: 0,
      explanation:
        'Measurable performance targets with consequences live in the SLA. An MOU states intent and is usually not legally binding, an NDA covers confidentiality, and a BPA sets out how two partners share profit and responsibility.',
    },
    {
      id: 'm-forensics-1',
      domain: '4.0',
      topic: 'forensics',
      objective: '4.9',
      question:
        'During an investigation you must collect evidence from a running server. Following order of volatility, what do you capture first?',
      choices: [
        'The system event logs on disk',
        'The contents of RAM and running processes',
        'A full disk image',
        'Archived backup tapes'],
      answer: 1,
      explanation:
        'Order of volatility runs from most fleeting to most durable: CPU registers and cache, then RAM, then temporary files and swap, then disk, then remote logs, then backups and printouts. Pull the plug first and RAM is gone forever.',
    },
    {
      id: 'm-siem-1',
      domain: '4.0',
      topic: 'siem-soar',
      objective: '4.4',
      question:
        'When an endpoint is flagged as compromised, the platform automatically isolates the host, opens a ticket, and submits the file hash for analysis, with no analyst action. What is doing this?',
      choices: [ 'EDR signature update','SIEM', 'SOAR', 'DLP'],
      answer: 2,
      explanation:
        'A multi-step playbook running on its own is SOAR. A SIEM collects and correlates logs and raises the alert, but a human decides what to do with it. If the scenario emphasizes automated response, it is SOAR.',
    },
    {
      id: 'm-dmarc-1',
      domain: '4.0',
      topic: 'email-security',
      objective: '4.5',
      question:
        'A company wants to publish a policy telling receiving mail servers what to do with messages that fail authentication checks, and to receive reports about it. Which record does that?',
      choices: [ 'MX','SPF', 'DKIM', 'DMARC'],
      answer: 3,
      explanation:
        'DMARC sits on top of SPF and DKIM. It sets the policy (none, quarantine, reject) and enables reporting. SPF lists who is allowed to send for the domain, DKIM signs the message so it can be verified. All three are DNS TXT records except MX.',
    },
    {
      id: 'm-tokenize-1',
      domain: '3.0',
      topic: 'data-protection',
      objective: '3.3',
      question:
        'A retailer wants to remove card numbers from its own systems while still being able to process repeat charges. Which technique fits best?',
      choices: [ 'Tokenization', 'Full disk encryption', 'Hashing','Data masking'],
      answer: 0,
      explanation:
        'Tokenization swaps the card number for a meaningless token, with the real value held in a separate vault. The merchant keeps working with the token and drops out of most PCI scope. Masking only hides characters for display, and hashing is one way so you could not charge the card again.',
    },
    {
      id: 'm-snmp-1',
      domain: '4.0',
      topic: 'secure-protocols',
      objective: '4.5',
      question:
        'A scan reports network switches responding to SNMP with the community string "public". What is the correct remediation?',
      choices: [
        'Change the community string to something complex and keep SNMPv2c',
        'Move to SNMPv3 with authentication and encryption',
        'Move SNMP from UDP 161 to TCP 161',
        'Disable SNMP entirely on all devices'],
      answer: 1,
      explanation:
        'v1 and v2c send the community string in cleartext, so a stronger string still crosses the wire readable. v3 adds real authentication and encryption. Note the port does not change, which is the detail the exam likes to test. Disabling SNMP outright would break monitoring, so it is not the best answer.',
    },
  ] as Draft[]
).map(asDifficulty('medium'));

export const ALL_QUIZ: QuizQuestion[] = [...EASY_QUIZ, ...MEDIUM_QUIZ];
