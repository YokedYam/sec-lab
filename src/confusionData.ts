import type { DomainId, TopicId } from './study';

// The Confusion Pairs bank.
//
// Security+ rarely asks "what is X". It asks you to pick X over a neighbour
// that sounds almost identical, and the neighbour is always one of the same
// twenty or so pairs. So this drill does not test definitions. It shows one
// scenario cue at a time and asks which of the confusable terms it points at,
// which is the actual skill the exam grades.
//
// Every set carries a `tell`: the single sentence that separates the terms.
// If you can say the tell out loud, you own the pair.

export interface ConfusionTerm {
  id: string;
  name: string;
  full?: string; // spelled-out acronym
  oneLine: string;
}

export interface ConfusionCue {
  id: string;
  text: string;
  term: string; // ConfusionTerm.id
  why: string;
}

export interface ConfusionSet {
  id: string;
  title: string;
  domain: DomainId;
  topic: TopicId;
  tell: string;
  terms: ConfusionTerm[];
  cues: ConfusionCue[];
}

export const CONFUSION_SETS: ConfusionSet[] = [
  {
    id: 'nac-dlp',
    title: 'NAC vs DLP',
    domain: '3.0',
    topic: 'data-protection',
    tell: 'NAC decides who gets ON the network. DLP decides what gets OUT of it.',
    terms: [
      {
        id: 'nac',
        name: 'NAC',
        full: 'Network Access Control',
        oneLine: 'Checks a device at the door and admits, quarantines, or blocks it.',
      },
      {
        id: 'dlp',
        name: 'DLP',
        full: 'Data Loss Prevention',
        oneLine: 'Inspects data in motion or at rest and stops sensitive content from leaving.',
      },
    ],
    cues: [
      {
        id: 'nac-dlp-1',
        text: 'An employee emails a spreadsheet of customer card numbers to a personal address. The message is blocked before it leaves.',
        term: 'dlp',
        why: 'The device was already trusted and connected. What got stopped was the content on its way out, which is DLP.',
      },
      {
        id: 'nac-dlp-2',
        text: 'A contractor laptop joins the corporate wireless. It is missing current antivirus definitions, so it lands on a remediation VLAN instead of the production network.',
        term: 'nac',
        why: 'A posture check at connection time, with quarantine as the outcome. Textbook NAC.',
      },
      {
        id: 'nac-dlp-3',
        text: 'A user tries to copy a folder marked Confidential onto a USB drive and the copy fails with a policy message.',
        term: 'dlp',
        why: 'Removable media is one of the three classic DLP channels, alongside email and web upload.',
      },
      {
        id: 'nac-dlp-4',
        text: 'You want unmanaged personal phones to reach only the guest internet, never internal file shares.',
        term: 'nac',
        why: 'Admission and segmentation based on what the device is. That decision happens at the door.',
      },
    ],
  },
  {
    id: 'rto-rpo',
    title: 'RTO vs RPO',
    domain: '5.0',
    topic: 'risk-management',
    tell: 'RTO is how long you can be DOWN. RPO is how much data you can LOSE.',
    terms: [
      {
        id: 'rto',
        name: 'RTO',
        full: 'Recovery Time Objective',
        oneLine: 'The maximum tolerable outage length before the business is really hurt.',
      },
      {
        id: 'rpo',
        name: 'RPO',
        full: 'Recovery Point Objective',
        oneLine: 'The maximum tolerable amount of data loss, measured backwards from the outage.',
      },
    ],
    cues: [
      {
        id: 'rto-rpo-1',
        text: 'Leadership decides the order system must be usable again within four hours of any failure.',
        term: 'rto',
        why: 'A clock running forward from the outage to the moment service returns.',
      },
      {
        id: 'rto-rpo-2',
        text: 'The team moves database backups from nightly to every 15 minutes.',
        term: 'rpo',
        why: 'Backup frequency is the lever that sets data loss. More frequent backups means a tighter RPO.',
      },
      {
        id: 'rto-rpo-3',
        text: 'After a crash the business can accept losing at most one hour of transactions.',
        term: 'rpo',
        why: 'The sentence measures lost work, not lost time. Counting backwards is always RPO.',
      },
      {
        id: 'rto-rpo-4',
        text: 'A warm site is upgraded to a hot site so failover completes in minutes instead of a day.',
        term: 'rto',
        why: 'Site tier is a recovery speed decision, so it moves RTO.',
      },
    ],
  },
  {
    id: 'sod-dual-control',
    title: 'Separation of Duties vs Dual Control',
    domain: '1.0',
    topic: 'control-types',
    tell: 'Separation of duties splits a task across DIFFERENT steps. Dual control needs two people for the SAME step, at the same time.',
    terms: [
      {
        id: 'sod',
        name: 'Separation of Duties',
        oneLine: 'No single person owns every stage of a sensitive process.',
      },
      {
        id: 'dual',
        name: 'Dual Control',
        oneLine: 'One action cannot happen unless two authorized people act together.',
      },
    ],
    cues: [
      {
        id: 'sod-1',
        text: 'The person who creates a vendor record in the payment system is not allowed to approve payments to it.',
        term: 'sod',
        why: 'Two different steps, create and approve, handed to two different roles.',
      },
      {
        id: 'sod-2',
        text: 'Opening the safe in the data centre needs two managers to turn their keys at once.',
        term: 'dual',
        why: 'One action, blocked until two people perform it together. That simultaneity is the giveaway.',
      },
      {
        id: 'sod-3',
        text: 'A developer writes the code but cannot be the one who pushes it to production.',
        term: 'sod',
        why: 'Splitting a workflow into stages nobody can span alone.',
      },
      {
        id: 'sod-4',
        text: 'Restoring the root encryption key requires two custodians to each enter half of it.',
        term: 'dual',
        why: 'Split knowledge feeding one single action. Neither half works alone.',
      },
    ],
  },
  {
    id: 'least-priv-need-to-know',
    title: 'Least Privilege vs Need to Know',
    domain: '1.0',
    topic: 'access-control-models',
    tell: 'Least privilege limits what you can DO. Need to know limits what you can SEE.',
    terms: [
      {
        id: 'least',
        name: 'Least Privilege',
        oneLine: 'Give an account only the permissions its job requires, and nothing more.',
      },
      {
        id: 'ntk',
        name: 'Need to Know',
        oneLine: 'Even with the right clearance, you only get the specific data your task requires.',
      },
    ],
    cues: [
      {
        id: 'ltk-1',
        text: 'A help desk technician can reset passwords but cannot create new domain admin accounts.',
        term: 'least',
        why: 'A limit on actions and permissions, sized to the job.',
      },
      {
        id: 'ltk-2',
        text: 'An analyst holds Top Secret clearance but is still denied the file for an operation they are not assigned to.',
        term: 'ntk',
        why: 'Clearance was sufficient and access was still refused. Only need to know does that.',
      },
      {
        id: 'ltk-3',
        text: 'A service account that only reads a log directory is created without write access anywhere.',
        term: 'least',
        why: 'Permissions trimmed to the minimum the process needs to run.',
      },
      {
        id: 'ltk-4',
        text: 'HR staff can open the payroll system but only see records for their own assigned region.',
        term: 'ntk',
        why: 'Same system, same role, narrower slice of the data. That is a visibility limit.',
      },
    ],
  },
  {
    id: 'policy-standard-procedure',
    title: 'Policy vs Standard vs Procedure vs Guideline',
    domain: '5.0',
    topic: 'governance',
    tell: 'Policy says WHY and what is required. Standard says the exact SPEC. Procedure says the STEPS. Guideline is only a SUGGESTION.',
    terms: [
      { id: 'policy', name: 'Policy', oneLine: 'High level statement of intent and requirement. Mandatory, but not specific.' },
      { id: 'standard', name: 'Standard', oneLine: 'The measurable specification that makes the policy enforceable. Mandatory.' },
      { id: 'procedure', name: 'Procedure', oneLine: 'The numbered steps somebody follows to do the thing. Mandatory.' },
      { id: 'guideline', name: 'Guideline', oneLine: 'Recommended good practice. Optional by design.' },
    ],
    cues: [
      {
        id: 'psp-1',
        text: '"All company data must be protected from unauthorized disclosure."',
        term: 'policy',
        why: 'A requirement with no numbers and no steps. Intent only.',
      },
      {
        id: 'psp-2',
        text: '"Passwords must be at least 14 characters and cannot be reused for 24 cycles."',
        term: 'standard',
        why: 'A hard, testable spec. If you can audit it with a number, it is a standard.',
      },
      {
        id: 'psp-3',
        text: '"1. Open the console. 2. Select the user. 3. Click Reset. 4. Log the ticket number."',
        term: 'procedure',
        why: 'Ordered steps for one task.',
      },
      {
        id: 'psp-4',
        text: '"Consider using a passphrase of unrelated words, which users tend to remember better."',
        term: 'guideline',
        why: 'The word "consider" makes it advisory. Guidelines are the only optional one.',
      },
    ],
  },
  {
    id: 'stuffing-spraying',
    title: 'Credential Stuffing vs Password Spraying',
    domain: '2.0',
    topic: 'password-attacks',
    tell: 'Stuffing reuses REAL leaked pairs across sites. Spraying tries a few COMMON passwords against many accounts.',
    terms: [
      {
        id: 'stuffing',
        name: 'Credential Stuffing',
        oneLine: 'Replay username and password pairs from an old breach against other services.',
      },
      {
        id: 'spraying',
        name: 'Password Spraying',
        oneLine: 'Try one common password across a large list of accounts to dodge lockout.',
      },
    ],
    cues: [
      {
        id: 'cs-1',
        text: 'Logs show one login attempt against each of 4,000 accounts, all using "Autumn2026!".',
        term: 'spraying',
        why: 'Wide and shallow, one guess per account. That shape exists specifically to stay under lockout thresholds.',
      },
      {
        id: 'cs-2',
        text: 'An attacker buys a dump from an unrelated retailer breach and replays those exact email and password combinations against your portal.',
        term: 'stuffing',
        why: 'Real, previously valid pairs reused elsewhere. It works only because people reuse passwords.',
      },
      {
        id: 'cs-3',
        text: 'Most attempts fail instantly, but the handful that succeed all belong to users who reused a password from a site breached last year.',
        term: 'stuffing',
        why: 'The success pattern tracks password reuse, which is the stuffing signature.',
      },
      {
        id: 'cs-4',
        text: 'No account hits its lockout threshold, yet the authentication server sees a huge spike in failed logins across the whole directory.',
        term: 'spraying',
        why: 'Deliberately staying below lockout while going broad is the defining trait of spraying.',
      },
    ],
  },
  {
    id: 'xss-csrf',
    title: 'XSS vs CSRF',
    domain: '2.0',
    topic: 'web-attacks',
    tell: 'XSS makes the SITE run the attacker\'s script. CSRF makes the USER send the attacker\'s request.',
    terms: [
      {
        id: 'xss',
        name: 'XSS',
        full: 'Cross-site Scripting',
        oneLine: 'Injected script runs in another visitor\'s browser in the site\'s own context.',
      },
      {
        id: 'csrf',
        name: 'CSRF',
        full: 'Cross-site Request Forgery',
        oneLine: 'Tricks an already logged-in user\'s browser into firing an action they did not intend.',
      },
    ],
    cues: [
      {
        id: 'xc-1',
        text: 'A comment field stores <script> tags, and every later visitor to that page silently ships their session cookie to an attacker server.',
        term: 'xss',
        why: 'Stored script executing in other users\' browsers. Cookie theft is the classic XSS payoff.',
      },
      {
        id: 'xc-2',
        text: 'A user logged into their bank opens a malicious page in another tab, and a hidden form there submits a transfer using their live session.',
        term: 'csrf',
        why: 'No script runs on the bank site. The browser is simply tricked into sending an authenticated request.',
      },
      {
        id: 'xc-3',
        text: 'The fix is to add an unpredictable per-session token to every state-changing form and verify it server side.',
        term: 'csrf',
        why: 'Anti-forgery tokens exist for exactly this. The attacker cannot read or guess the token.',
      },
      {
        id: 'xc-4',
        text: 'The fix is to encode user-supplied output and apply a Content Security Policy.',
        term: 'xss',
        why: 'Output encoding and CSP stop injected markup from executing.',
      },
    ],
  },
  {
    id: 'tokenization-masking',
    title: 'Tokenization vs Masking vs Encryption',
    domain: '3.0',
    topic: 'data-protection',
    tell: 'Encryption is reversible with a key. Tokenization swaps in a meaningless stand-in stored in a vault. Masking just hides characters and is not meant to be undone.',
    terms: [
      { id: 'encrypt', name: 'Encryption', oneLine: 'Ciphertext that returns to plaintext with the right key.' },
      { id: 'token', name: 'Tokenization', oneLine: 'Replaces the value with an unrelated token; the real value lives in a separate vault.' },
      { id: 'mask', name: 'Masking', oneLine: 'Shows part of the value and hides the rest. Usually one way, for display.' },
    ],
    cues: [
      {
        id: 'tm-1',
        text: 'A receipt shows the card as **** **** **** 4111 so the clerk can confirm the last four digits.',
        term: 'mask',
        why: 'Partial display for human use. Nothing is stored or recoverable here.',
      },
      {
        id: 'tm-2',
        text: 'A payment processor stores 4929-XXXX in its database while the real number sits in a hardened vault the merchant never touches.',
        term: 'token',
        why: 'A substitute value with no mathematical relationship to the original, mapped in a vault. This is how PCI scope gets reduced.',
      },
      {
        id: 'tm-3',
        text: 'A backup file is unreadable until the recovery key is supplied, at which point it is byte-for-byte the original.',
        term: 'encrypt',
        why: 'Fully reversible with a key. That reversibility is what makes it encryption.',
      },
      {
        id: 'tm-4',
        text: 'The goal is to hand a realistic-looking dataset to a test team without ever exposing real customer values.',
        term: 'token',
        why: 'The stand-in keeps the format so systems still work, without carrying the sensitive value.',
      },
    ],
  },
  {
    id: 'rbac-abac-dac-mac',
    title: 'RBAC vs ABAC vs DAC vs MAC',
    domain: '4.0',
    topic: 'access-control-models',
    tell: 'RBAC keys off your JOB. ABAC keys off CONDITIONS. DAC lets the OWNER decide. MAC lets only the SYSTEM decide, by label.',
    terms: [
      { id: 'rbac', name: 'RBAC', full: 'Role-Based Access Control', oneLine: 'Permissions attach to a role, and people are put into roles.' },
      { id: 'abac', name: 'ABAC', full: 'Attribute-Based Access Control', oneLine: 'Access is evaluated from attributes: time, location, device, sensitivity.' },
      { id: 'dac', name: 'DAC', full: 'Discretionary Access Control', oneLine: 'The data owner grants access at their own discretion.' },
      { id: 'mac', name: 'MAC', full: 'Mandatory Access Control', oneLine: 'The system enforces clearance against classification labels. Nobody can override it.' },
    ],
    cues: [
      {
        id: 'ra-1',
        text: 'Every new hire in Accounting automatically gets the same permission set, granted by adding them to one group.',
        term: 'rbac',
        why: 'Permissions bundled by job function. Roles are the unit of assignment.',
      },
      {
        id: 'ra-2',
        text: 'Access is granted only if the request comes from a managed device, inside the country, during working hours.',
        term: 'abac',
        why: 'Multiple runtime attributes evaluated together. That combination is only ABAC.',
      },
      {
        id: 'ra-3',
        text: 'A user creates a document and chooses which colleagues can open it.',
        term: 'dac',
        why: 'The owner decides. Standard NTFS and file share permissions work this way.',
      },
      {
        id: 'ra-4',
        text: 'A file is labelled Secret. Users cleared only to Confidential cannot open it, and no administrator can grant an exception.',
        term: 'mac',
        why: 'Labels plus clearances enforced by the system, with no discretion. This is the military and SELinux model.',
      },
    ],
  },
  {
    id: 'ocsp-crl',
    title: 'OCSP vs CRL',
    domain: '1.0',
    topic: 'pki',
    tell: 'CRL is a whole downloaded LIST. OCSP is a live LOOKUP of one certificate.',
    terms: [
      {
        id: 'crl',
        name: 'CRL',
        full: 'Certificate Revocation List',
        oneLine: 'A signed list of every revoked certificate, published by the CA and pulled down in bulk.',
      },
      {
        id: 'ocsp',
        name: 'OCSP',
        full: 'Online Certificate Status Protocol',
        oneLine: 'Ask a responder about one specific certificate and get good, revoked, or unknown.',
      },
    ],
    cues: [
      {
        id: 'oc-1',
        text: 'The client downloads a large file from the CA periodically and checks whether the serial number appears in it.',
        term: 'crl',
        why: 'Bulk list, fetched on a schedule, so it can be stale between publications.',
      },
      {
        id: 'oc-2',
        text: 'The web server attaches a recent signed status response to the TLS handshake so the client does not have to ask the CA itself.',
        term: 'ocsp',
        why: 'That is OCSP stapling, which exists to fix the privacy and latency cost of the client asking directly.',
      },
      {
        id: 'oc-3',
        text: 'A browser sends a single query naming one certificate and gets back a one-word status.',
        term: 'ocsp',
        why: 'One certificate, one real-time answer.',
      },
      {
        id: 'oc-4',
        text: 'The main complaint is that the file keeps growing and clients may be working from a copy that is hours old.',
        term: 'crl',
        why: 'Size and staleness are the two classic CRL problems, and the reason OCSP was created.',
      },
    ],
  },
  {
    id: 'iaas-paas-saas',
    title: 'IaaS vs PaaS vs SaaS',
    domain: '3.0',
    topic: 'cloud-models',
    tell: 'IaaS you patch the OS. PaaS you only ship code. SaaS you just log in.',
    terms: [
      { id: 'iaas', name: 'IaaS', full: 'Infrastructure as a Service', oneLine: 'You rent virtual machines, storage, and network. You own the OS upward.' },
      { id: 'paas', name: 'PaaS', full: 'Platform as a Service', oneLine: 'You deploy an application onto a managed runtime. You own the code and its data.' },
      { id: 'saas', name: 'SaaS', full: 'Software as a Service', oneLine: 'You consume finished software. You own your data and your account settings.' },
    ],
    cues: [
      {
        id: 'ips-1',
        text: 'Your team is responsible for installing the monthly operating system patches on the servers you run in the cloud.',
        term: 'iaas',
        why: 'OS patching sitting with the customer is the single clearest IaaS marker.',
      },
      {
        id: 'ips-2',
        text: 'Developers push a web app and the provider handles the runtime, the OS, and scaling underneath it.',
        term: 'paas',
        why: 'Code in, platform managed. The customer never sees the OS.',
      },
      {
        id: 'ips-3',
        text: 'Staff use a hosted email and document suite. Your only security work is configuring accounts, sharing rules, and MFA.',
        term: 'saas',
        why: 'Nothing to deploy or patch. Configuration and identity are the entire customer responsibility.',
      },
      {
        id: 'ips-4',
        text: 'A misconfigured storage container you provisioned yourself exposes files publicly.',
        term: 'iaas',
        why: 'You provisioned the resource, so its configuration is yours. Under the shared responsibility model that is a customer failure, not a provider one.',
      },
    ],
  },
  {
    id: 'bluejacking-bluesnarfing',
    title: 'Bluejacking vs Bluesnarfing',
    domain: '2.0',
    topic: 'wireless-attacks',
    tell: 'Bluejacking SENDS you something. Bluesnarfing STEALS something. Snarf sounds like snatch.',
    terms: [
      { id: 'jack', name: 'Bluejacking', oneLine: 'Pushes an unsolicited message to a nearby Bluetooth device. Annoying, not a breach.' },
      { id: 'snarf', name: 'Bluesnarfing', oneLine: 'Pulls data off a Bluetooth device without permission. An actual data breach.' },
    ],
    cues: [
      {
        id: 'bl-1',
        text: 'A traveller in an airport receives an unexpected contact card on their phone from a stranger nearby.',
        term: 'jack',
        why: 'Something arrived. Nothing left the device.',
      },
      {
        id: 'bl-2',
        text: 'An attacker in a cafe copies the contact list and calendar off a nearby phone with Bluetooth left discoverable.',
        term: 'snarf',
        why: 'Data left the device without consent. That is theft, so it is snarfing.',
      },
      {
        id: 'bl-3',
        text: 'The impact is reputational nuisance and spam. No confidentiality was lost.',
        term: 'jack',
        why: 'If nothing was taken, it cannot be snarfing.',
      },
      {
        id: 'bl-4',
        text: 'The incident is reported as a confidentiality breach requiring notification.',
        term: 'snarf',
        why: 'Notification obligations follow data loss, which only snarfing causes.',
      },
    ],
  },
  {
    id: 'evil-twin-rogue-wardriving',
    title: 'Evil Twin vs Rogue AP vs War Driving',
    domain: '2.0',
    topic: 'wireless-attacks',
    tell: 'Rogue AP is UNAUTHORIZED. Evil twin IMPERSONATES yours. War driving is just MAPPING from a car.',
    terms: [
      { id: 'rogue', name: 'Rogue AP', oneLine: 'Any access point on your network that nobody authorized. Often well-meaning, still dangerous.' },
      { id: 'twin', name: 'Evil Twin', oneLine: 'An attacker AP that copies your SSID to lure clients into associating with it.' },
      { id: 'wardrive', name: 'War Driving', oneLine: 'Driving around recording wireless networks and their locations. Reconnaissance, not attack.' },
    ],
    cues: [
      {
        id: 'et-1',
        text: 'An employee plugs a consumer wireless router into a wall jack so their corner of the office gets better signal.',
        term: 'rogue',
        why: 'Unauthorized, but not impersonating anything. Intent does not matter to the classification.',
      },
      {
        id: 'et-2',
        text: 'Guests in the lobby connect to an access point broadcasting your exact guest SSID, and their traffic is being intercepted.',
        term: 'twin',
        why: 'The SSID is deliberately cloned to harvest connections. Cloning is what makes it a twin.',
      },
      {
        id: 'et-3',
        text: 'A car circles a business park with a laptop and GPS, logging every SSID it can hear.',
        term: 'wardrive',
        why: 'Collection and mapping only. No association, no interception.',
      },
      {
        id: 'et-4',
        text: 'The mitigation is a wireless intrusion prevention system that flags any AP broadcasting a corporate SSID from an unknown radio.',
        term: 'twin',
        why: 'Detecting a duplicated SSID from an unexpected source is the evil twin control specifically.',
      },
    ],
  },
  {
    id: 'siem-soar',
    title: 'SIEM vs SOAR',
    domain: '4.0',
    topic: 'siem-soar',
    tell: 'SIEM COLLECTS and ALERTS. SOAR ACTS on the alert.',
    terms: [
      {
        id: 'siem',
        name: 'SIEM',
        full: 'Security Information and Event Management',
        oneLine: 'Aggregates and correlates logs from everywhere, then raises alerts a human reviews.',
      },
      {
        id: 'soar',
        name: 'SOAR',
        full: 'Security Orchestration, Automation, and Response',
        oneLine: 'Runs playbooks that take action automatically once something is detected.',
      },
    ],
    cues: [
      {
        id: 'ss-1',
        text: 'Firewall, endpoint, and domain controller logs all land in one place, where a correlation rule fires on impossible travel.',
        term: 'siem',
        why: 'Aggregation plus correlation plus alerting. That is the whole SIEM job.',
      },
      {
        id: 'ss-2',
        text: 'When a host is flagged as infected it is automatically isolated, a ticket is opened, and the hash is submitted for analysis, with no analyst involved.',
        term: 'soar',
        why: 'A multi-step playbook executing on its own. Automated response is the SOAR half.',
      },
      {
        id: 'ss-3',
        text: 'The goal is to cut the time analysts spend on repetitive tier-one work.',
        term: 'soar',
        why: 'Orchestration exists to remove repetitive human steps.',
      },
      {
        id: 'ss-4',
        text: 'The problem is that logs live in eight consoles and nobody can build one timeline of an incident.',
        term: 'siem',
        why: 'The single pane of glass and the shared timeline are the SIEM value proposition.',
      },
    ],
  },
  {
    id: 'ids-ips',
    title: 'IDS vs IPS',
    domain: '3.0',
    topic: 'ids-ips',
    tell: 'IDS sits OUT of line and tells you. IPS sits IN line and stops it.',
    terms: [
      { id: 'ids', name: 'IDS', full: 'Intrusion Detection System', oneLine: 'Watches a copy of the traffic and alerts. It cannot block.' },
      { id: 'ips', name: 'IPS', full: 'Intrusion Prevention System', oneLine: 'Sits in the traffic path and can drop the packet before it arrives.' },
    ],
    cues: [
      {
        id: 'ii-1',
        text: 'The sensor is fed by a SPAN port and generates an alert two seconds after the exploit lands.',
        term: 'ids',
        why: 'A mirrored feed means the traffic already passed. Out of band always means detection only.',
      },
      {
        id: 'ii-2',
        text: 'A false positive on this device takes down legitimate business traffic.',
        term: 'ips',
        why: 'Only an inline device can break production with a false positive. That risk is the tradeoff for blocking.',
      },
      {
        id: 'ii-3',
        text: 'The malicious packet never reaches the target server.',
        term: 'ips',
        why: 'Prevention before arrival requires being in the path.',
      },
      {
        id: 'ii-4',
        text: 'The team wants visibility into attacks with zero chance of affecting availability.',
        term: 'ids',
        why: 'No availability risk is exactly why organizations pick detection over prevention.',
      },
    ],
  },
  {
    id: 'vuln-threat-risk-exploit',
    title: 'Vulnerability vs Threat vs Risk vs Exploit',
    domain: '5.0',
    topic: 'risk-management',
    tell: 'Vulnerability is the WEAKNESS. Threat is who or what might HIT it. Exploit is the TOOL that does. Risk is the odds times the damage.',
    terms: [
      { id: 'vuln', name: 'Vulnerability', oneLine: 'A weakness that could be taken advantage of.' },
      { id: 'threat', name: 'Threat', oneLine: 'The actor or event with the potential to cause harm.' },
      { id: 'exploit', name: 'Exploit', oneLine: 'The specific code or technique that turns a weakness into an incident.' },
      { id: 'risk', name: 'Risk', oneLine: 'Likelihood combined with impact. The only one that is a calculation.' },
    ],
    cues: [
      {
        id: 'vtr-1',
        text: 'An unpatched web server is running a version with a known flaw in its request parser.',
        term: 'vuln',
        why: 'A weakness that exists whether or not anyone ever attacks it.',
      },
      {
        id: 'vtr-2',
        text: 'A ransomware crew is actively targeting organizations in your sector.',
        term: 'threat',
        why: 'An actor with capability and intent. Threats exist independently of your weaknesses.',
      },
      {
        id: 'vtr-3',
        text: 'Proof-of-concept code is published on GitHub that reliably triggers the flaw.',
        term: 'exploit',
        why: 'The working technique. Its publication is what usually moves the risk rating.',
      },
      {
        id: 'vtr-4',
        text: 'The team estimates a 20 percent annual chance of a $400,000 outage and reports the number to leadership.',
        term: 'risk',
        why: 'Likelihood times impact, expressed as a number. Only risk is quantified.',
      },
    ],
  },
];

export const confusionById = (id: string): ConfusionSet | undefined =>
  CONFUSION_SETS.find((s) => s.id === id);

export const ALL_CUES = CONFUSION_SETS.flatMap((set) =>
  set.cues.map((cue) => ({ set, cue }))
);
