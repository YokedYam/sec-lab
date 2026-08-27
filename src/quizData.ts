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

// ---------------------------------------------------------------------------
// EASY: vocabulary and single-concept checks.
//
// The point of this bank is to get the words solid before any scenario dressing
// goes on top. If you cannot say what a term means in one sentence, a scenario
// question about it is just a guess. Covers all 28 objectives.
// ---------------------------------------------------------------------------
export const EASY_QUIZ: QuizQuestion[] = (
  [
    // ---- 1.1 Security controls ----
    {
      id: 'e-1-1-a', domain: '1.0', topic: 'control-types', objective: '1.1',
      question: 'Which of these is an OPERATIONAL control?',
      choices: [ 'Security awareness training run by staff', 'A locked server rack', 'A written risk assessment','A firewall rule'],
      answer: 0,
      explanation: 'Operational means people carrying out the work. Training delivered by staff is operational. The firewall rule is technical, the rack is physical, and the risk assessment is managerial.',
    },
    {
      id: 'e-1-1-b', domain: '1.0', topic: 'control-types', objective: '1.1',
      question: 'A control that only discourages an attacker without actually stopping them is called what?',
      choices: ['Preventive', 'Deterrent', 'Detective', 'Compensating'],
      answer: 1,
      explanation: 'Deterrent. A warning sign, a visible camera, or a login banner all discourage. None of them physically block anyone who decides to continue.',
    },
    {
      id: 'e-1-1-c', domain: '1.0', topic: 'control-types', objective: '1.1',
      question: 'You cannot patch a legacy system, so you isolate it on its own network segment instead. What kind of control is the isolation?',
      choices: [ 'Detective','Corrective', 'Compensating', 'Directive'],
      answer: 2,
      explanation: 'Compensating. The proper control is impossible, so something else stands in for it. Whenever a question says the real fix cannot be applied, compensating is almost always the answer.',
    },

    // ---- 1.2 Fundamental concepts ----
    {
      id: 'e-1-2-a', domain: '1.0', topic: 'cia-triad', objective: '1.2',
      question: 'A ransomware attack encrypts a file server so staff cannot open their documents. Which part of the CIA triad was hit hardest?',
      choices: [ 'Non-repudiation','Confidentiality', 'Integrity', 'Availability'],
      answer: 3,
      explanation: 'The files still exist and nobody read them, they just cannot be reached. That is availability. If the attacker also copied the data out, confidentiality gets hit too, which is why double extortion is called that.',
    },
    {
      id: 'e-1-2-b', domain: '1.0', topic: 'cia-triad', objective: '1.2',
      question: 'What does non-repudiation mean?',
      choices: [ 'The sender cannot credibly deny having sent it', 'The system stays online', 'Access is granted based on job role','Data cannot be read by anyone else'],
      answer: 0,
      explanation: 'You cannot take it back. A digital signature gives you this, because only the holder of the private key could have produced it. A plain hash proves the data did not change but says nothing about who sent it.',
    },
    {
      id: 'e-1-2-c', domain: '1.0', topic: 'aaa', objective: '1.2',
      question: 'In the AAA framework, which step decides what you are allowed to do?',
      choices: ['Authentication', 'Authorization', 'Accounting', 'Identification'],
      answer: 1,
      explanation: 'Authorization. Identification is the claim, authentication is the proof, authorization is the permission set, and accounting is the log of what you did. The exam separates all four.',
    },
    {
      id: 'e-1-2-d', domain: '1.0', topic: 'zero-trust', objective: '1.2',
      question: 'In a Zero Trust architecture, which component actually makes the allow or deny decision?',
      choices: [ 'Identity provider','Policy Enforcement Point', 'Policy Engine', 'Policy Administrator'],
      answer: 2,
      explanation: 'The Policy Engine decides. The Policy Administrator issues or revokes the access token based on that decision, and the Policy Enforcement Point is the gate that carries it out. Decide, issue, enforce.',
    },
    {
      id: 'e-1-2-e', domain: '1.0', topic: 'zero-trust', objective: '1.2',
      question: 'What is a honeypot used for?',
      choices: [ 'Backing up critical servers', 'Filtering spam email','Encrypting data at rest', 'Attracting and observing attackers on a decoy system'],
      answer: 3,
      explanation: 'A decoy that looks worth attacking, so you can watch technique and buy time. Related terms: a honeynet is a whole decoy network, honeyfiles are bait documents, and honeytokens are fake records that alert when they show up anywhere.',
    },
    {
      id: 'e-1-2-f', domain: '1.0', topic: 'cia-triad', objective: '1.2',
      question: 'What is a gap analysis?',
      choices: ['A comparison of where you are now against where you need to be', 'A scan for missing patches', 'A test of your backup restore time', 'A review of firewall rules'],
      answer: 0,
      explanation: 'Current state versus desired state, and the distance between them. It is how you find out what work a framework or a policy actually requires of you.',
    },

    // ---- 1.3 Change management ----
    {
      id: 'e-1-3-a', domain: '1.0', topic: 'change-management', objective: '1.3',
      question: 'Which part of a change plan describes how to undo the change if it fails?',
      choices: ['Impact analysis', 'Backout plan', 'Maintenance window', 'Standard operating procedure'],
      answer: 1,
      explanation: 'The backout plan. If a question asks what lets you return to a known good state after a bad change, this is it every time.',
    },
    {
      id: 'e-1-3-b', domain: '1.0', topic: 'change-management', objective: '1.3',
      question: 'A change board wants to know what else might break if a proposed change goes ahead. What are they asking for?',
      choices: [ 'Version control', 'Approval process','Impact analysis', 'Test results'],
      answer: 2,
      explanation: 'Impact analysis looks at downstream effects: dependencies, other services, and the systems nobody thought about. Test results tell you whether the change itself works, which is a different question.',
    },

    // ---- 1.4 Cryptography ----
    {
      id: 'e-1-4-a', domain: '1.0', topic: 'symmetric-asymmetric', objective: '1.4',
      question: 'Why is symmetric encryption used for the bulk of the data in a TLS session?',
      choices: [ 'It requires no key at all', 'It provides non-repudiation','It is the only kind that can be decrypted', 'It is far faster than asymmetric encryption'],
      answer: 3,
      explanation: 'Speed. Asymmetric is slow, so TLS uses it only in the handshake to agree on a shared symmetric key, then switches. Picking asymmetric because it sounds stronger is the classic miss.',
    },
    {
      id: 'e-1-4-b', domain: '1.0', topic: 'hashing', objective: '1.4',
      question: 'What security property does hashing a file provide?',
      choices: [ 'Integrity', 'Availability', 'Authentication','Confidentiality'],
      answer: 0,
      explanation: 'A hash proves the file did not change. It hides nothing and anyone can compute it, so there is no confidentiality and no proof of identity. Add a private key and you get a digital signature.',
    },
    {
      id: 'e-1-4-c', domain: '1.0', topic: 'hashing', objective: '1.4',
      question: 'What problem does salting a password hash solve?',
      choices: ['It slows down a brute force attack', 'It makes identical passwords hash differently, defeating rainbow tables', 'It encrypts the password so it can be recovered', 'It shortens the hash for storage'],
      answer: 1,
      explanation: 'A salt is random data added before hashing, so two users with the same password get different hashes and precomputed tables become useless. Slowing brute force is a different tool: key stretching, like PBKDF2 or bcrypt.',
    },
    {
      id: 'e-1-4-d', domain: '1.0', topic: 'digital-signatures', objective: '1.4',
      question: 'To create a digital signature, which key do you use?',
      choices: [ 'The recipient private key', 'Your own public key', 'Your own private key','The recipient public key'],
      answer: 2,
      explanation: 'You sign with your private key, and anyone verifies with your public key. Encrypting for confidentiality runs the other way: encrypt with their public key, they decrypt with their private one.',
    },
    {
      id: 'e-1-4-e', domain: '1.0', topic: 'pki', objective: '1.4',
      question: 'What does a Registration Authority do in a PKI?',
      choices: [ 'Publishes the revocation list', 'Stores private keys for recovery','Signs certificates', 'Verifies identity before a certificate is issued'],
      answer: 3,
      explanation: 'The RA checks who you are. It never signs anything. The CA does the signing, and the root CA usually stays offline so an intermediate can do the day to day work.',
    },
    {
      id: 'e-1-4-f', domain: '1.0', topic: 'pki', objective: '1.4',
      question: 'What is a wildcard certificate used for?',
      choices: [ 'All subdomains of a single domain', 'Multiple unrelated domains', 'Signing code instead of securing a site','Any domain on the internet'],
      answer: 0,
      explanation: 'A wildcard like *.example.com covers every subdomain at that one level. For genuinely different domains you use the Subject Alternative Name field instead.',
    },
    {
      id: 'e-1-4-g', domain: '1.0', topic: 'obfuscation', objective: '1.4',
      question: 'Hiding a message inside an image file is called what?',
      choices: ['Tokenization', 'Steganography', 'Masking', 'Hashing'],
      answer: 1,
      explanation: 'Steganography hides data inside other data, so nobody knows a message is there at all. That is different from encryption, where everyone can see there is a secret but cannot read it.',
    },
    {
      id: 'e-1-4-h', domain: '1.0', topic: 'pki', objective: '1.4',
      question: 'What is a Trusted Platform Module (TPM)?',
      choices: [ 'A software vault for application secrets','A cloud service that stores keys', 'A chip on the motherboard that stores keys for that specific device', 'A network appliance that generates certificates'],
      answer: 2,
      explanation: 'A TPM is hardware on one machine, used for things like full disk encryption keys and boot integrity. An HSM is a separate high-end device for an enterprise, and a KMS is the cloud service version.',
    },

    // ---- 2.1 Threat actors ----
    {
      id: 'e-2-1-a', domain: '2.0', topic: 'threat-actors', objective: '2.1',
      question: 'Which threat actor typically has the most funding and the most patience?',
      choices: [ 'Insider threat','Script kiddie', 'Hacktivist', 'Nation-state'],
      answer: 3,
      explanation: 'Nation-state actors have the deepest resources and will sit quietly in a network for months. Their motivation is espionage or disruption, not a quick payout.',
    },
    {
      id: 'e-2-1-b', domain: '2.0', topic: 'threat-actors', objective: '2.1',
      question: 'A hacktivist is primarily motivated by what?',
      choices: [ 'A political or philosophical belief', 'Proving technical skill', 'Corporate espionage','Financial gain'],
      answer: 0,
      explanation: 'Belief drives hacktivists, so their targets tend to be symbolic and their methods public, like defacement or leaking documents. Organized crime is the one motivated by money.',
    },
    {
      id: 'e-2-1-c', domain: '2.0', topic: 'threat-actors', objective: '2.1',
      question: 'A team spins up their own cloud subscription without telling IT. What is this called?',
      choices: ['Insider threat', 'Shadow IT', 'Supply chain risk', 'Unskilled attacker'],
      answer: 1,
      explanation: 'Shadow IT is technology used inside the organization without approval or oversight. Usually there is no bad intent, which is exactly why it goes unmonitored and unpatched.',
    },

    // ---- 2.2 Threat vectors ----
    {
      id: 'e-2-2-a', domain: '2.0', topic: 'social-engineering', objective: '2.2',
      question: 'An attacker calls an employee pretending to be from the help desk and asks for their password. What is this?',
      choices: [ 'Whaling','Phishing', 'Vishing', 'Smishing'],
      answer: 2,
      explanation: 'Voice phishing is vishing. Email is phishing and SMS is smishing. Whaling is the exception: it is named for the target being an executive, not for the channel.',
    },
    {
      id: 'e-2-2-b', domain: '2.0', topic: 'social-engineering', objective: '2.2',
      question: 'Registering a domain like "gooogle.com" to catch mistyped traffic is called what?',
      choices: [ 'Pretexting', 'Watering hole attack','Pharming', 'Typosquatting'],
      answer: 3,
      explanation: 'Typosquatting waits for a typo. Pharming is heavier: it poisons DNS or a hosts file so even the correctly typed name goes to the wrong place.',
    },
    {
      id: 'e-2-2-c', domain: '2.0', topic: 'social-engineering', objective: '2.2',
      question: 'What makes a supply chain attack effective?',
      choices: [ 'It compromises a trusted vendor or component that customers already trust', 'It uses stolen passwords', 'It floods the network with traffic','It targets the largest company directly'],
      answer: 0,
      explanation: 'You get in through something the target already trusts and already installs: a software update, a managed service provider, or a hardware component. The trust relationship does the hard part for the attacker.',
    },

    // ---- 2.3 Vulnerabilities ----
    {
      id: 'e-2-3-a', domain: '2.0', topic: 'vulnerability-types', objective: '2.3',
      question: 'What makes a vulnerability a zero-day?',
      choices: ['It scores 10.0 on CVSS', 'No patch exists because the vendor does not know about it yet', 'It can be exploited in under a day', 'It affects zero-trust architectures'],
      answer: 1,
      explanation: 'Zero-day means the defender has had zero days to fix it, because there is no patch. Severity is a completely separate axis, which is why compensating controls matter so much for these.',
    },
    {
      id: 'e-2-3-b', domain: '2.0', topic: 'vulnerability-types', objective: '2.3',
      question: 'An attacker breaks out of a guest virtual machine and reaches the host. What is this called?',
      choices: [ 'Sideloading','Privilege escalation', 'VM escape', 'Resource reuse'],
      answer: 2,
      explanation: 'VM escape. It is the worst case in virtualization because the hypervisor is supposed to be the hard boundary. Resource reuse is the related problem where memory or storage is handed to a new VM without being cleared.',
    },
    {
      id: 'e-2-3-c', domain: '2.0', topic: 'web-attacks', objective: '2.3',
      question: 'What is a buffer overflow?',
      choices: [ 'Sending more requests than a server can answer', 'Filling a disk until the system fails', 'Overwhelming a firewall with connections','Writing more data than a memory area was sized for, spilling into adjacent memory'],
      answer: 3,
      explanation: 'It is a memory problem, not a traffic problem. Writing past the end of a buffer can overwrite adjacent memory and change what the program does next, which is how it turns into code execution.',
    },

    // ---- 2.4 Malicious activity ----
    {
      id: 'e-2-4-a', domain: '2.0', topic: 'malware', objective: '2.4',
      question: 'What separates a worm from a virus?',
      choices: ['A worm spreads on its own without user action', 'A worm encrypts files', 'A worm only affects Linux', 'A worm hides in the boot sector'],
      answer: 0,
      explanation: 'Self-propagation is the worm tell. A virus needs a host file and a user to run it. If a scenario says it spread across the network by itself overnight, that is a worm.',
    },
    {
      id: 'e-2-4-b', domain: '2.0', topic: 'malware', objective: '2.4',
      question: 'Malicious code that sits dormant until a specific date or event is called what?',
      choices: ['Rootkit', 'Logic bomb', 'Trojan', 'Worm'],
      answer: 1,
      explanation: 'A logic bomb waits for a trigger. The classic exam scenario is code that fires when a specific employee record disappears from payroll.',
    },
    {
      id: 'e-2-4-c', domain: '2.0', topic: 'malware', objective: '2.4',
      question: 'What is a rootkit designed to do?',
      choices: [ 'Record keystrokes only','Encrypt files for ransom', 'Hide its own presence, often at the kernel level', 'Flood a target with traffic'],
      answer: 2,
      explanation: 'Rootkits are about staying hidden. Operating at kernel level means the tools you would normally use to look for it are the same tools it lies to, which is why boot integrity and TPM checks matter here.',
    },
    {
      id: 'e-2-4-d', domain: '2.0', topic: 'network-attacks', objective: '2.4',
      question: 'An attacker captures an authentication exchange and sends it again later to get in. What is this?',
      choices: [ 'Brute force', 'Amplification attack','On-path attack', 'Replay attack'],
      answer: 3,
      explanation: 'A replay attack reuses valid captured traffic. The defences are the ones that make a message good only once: timestamps, sequence numbers, and nonces.',
    },
    {
      id: 'e-2-4-e', domain: '2.0', topic: 'password-attacks', objective: '2.4',
      question: 'Trying one common password against thousands of accounts is called what?',
      choices: [ 'Password spraying', 'Dictionary attack','Brute force', 'Credential stuffing'],
      answer: 0,
      explanation: 'Spraying goes wide and shallow specifically to stay under account lockout thresholds. Stuffing is different: it replays real username and password pairs from an old breach.',
    },

    // ---- 2.5 Mitigations ----
    {
      id: 'e-2-5-a', domain: '2.0', topic: 'mitigations', objective: '2.5',
      question: 'An application allow list works by doing what?',
      choices: ['Blocking known bad software', 'Permitting only approved software and blocking everything else', 'Scanning downloads for viruses', 'Restricting which websites users can visit'],
      answer: 1,
      explanation: 'Deny by default, permit by exception. It is much stronger than a block list because it stops software nobody has seen before, and much more work to maintain for exactly the same reason.',
    },
    {
      id: 'e-2-5-b', domain: '2.0', topic: 'mitigations', objective: '2.5',
      question: 'Why does network segmentation limit the damage from a breach?',
      choices: [ 'It removes the need for patching','It encrypts traffic between hosts', 'It stops an attacker moving freely from one compromised host to everything else', 'It prevents malware from being downloaded'],
      answer: 2,
      explanation: 'Segmentation is about blast radius. The attacker still gets in somewhere, but lateral movement is what turns one workstation into the whole estate, and segmentation is what breaks that.',
    },

    // ---- 3.1 Architecture models ----
    {
      id: 'e-3-1-a', domain: '3.0', topic: 'cloud-models', objective: '3.1',
      question: 'Under the shared responsibility model, who patches the guest operating system in IaaS?',
      choices: [ 'Both, automatically', 'Neither, IaaS has no OS','The cloud provider', 'The customer'],
      answer: 3,
      explanation: 'In IaaS the OS is yours. In PaaS and SaaS the provider handles it. OS patching is the single fastest way to tell the three models apart in a question.',
    },
    {
      id: 'e-3-1-b', domain: '3.0', topic: 'cloud-models', objective: '3.1',
      question: 'What does Infrastructure as Code mean?',
      choices: [ 'Defining and deploying infrastructure from version-controlled configuration files', 'Storing code in a cloud repository', 'Running code without managing servers','Writing applications that run in the cloud'],
      answer: 0,
      explanation: 'The infrastructure is described in files you can review, version, and redeploy identically. That repeatability is the security benefit, because configuration drift is what makes environments diverge.',
    },
    {
      id: 'e-3-1-c', domain: '3.0', topic: 'cloud-models', objective: '3.1',
      question: 'What is an air-gapped network?',
      choices: ['A network with no wireless access points', 'A network physically isolated with no connection to other networks', 'A network segmented with VLANs', 'A network behind a next-generation firewall'],
      answer: 1,
      explanation: 'Physically separate, no link at all. That is stronger than logical segmentation, and it is why removable media becomes the main threat vector against air-gapped systems.',
    },

    // ---- 3.2 Enterprise infrastructure ----
    {
      id: 'e-3-2-a', domain: '3.0', topic: 'ids-ips', objective: '3.2',
      question: 'What is the main difference between an IDS and an IPS?',
      choices: [ 'An IPS only works on wireless networks','An IDS is hardware, an IPS is software', 'An IPS sits inline and can block traffic, an IDS only alerts', 'An IDS is faster'],
      answer: 2,
      explanation: 'Placement decides capability. Inline means it can drop the packet. Out of band, fed by a tap or SPAN port, means the traffic already passed and all you can do is alert.',
    },
    {
      id: 'e-3-2-b', domain: '3.0', topic: 'security-zones', objective: '3.2',
      question: 'Where should a public-facing web server be placed?',
      choices: [ 'On the guest wireless network', 'Directly on the internet with no firewall','On the internal LAN', 'In a screened subnet'],
      answer: 3,
      explanation: 'A screened subnet, which is the current name for what most people still call a DMZ. Reachable from outside, isolated from inside, so compromising it does not hand over the internal network.',
    },
    {
      id: 'e-3-2-c', domain: '3.0', topic: 'firewalls', objective: '3.2',
      question: 'Which device inspects HTTP requests specifically to stop attacks like SQL injection?',
      choices: [ 'Web application firewall', 'Load balancer', 'Jump server','Packet filtering firewall'],
      answer: 0,
      explanation: 'A WAF understands the application layer, so it can see a malicious query string. A network firewall looking at IPs and ports has no idea what is inside the request.',
    },
    {
      id: 'e-3-2-d', domain: '3.0', topic: 'security-zones', objective: '3.2',
      question: 'A security device fails and all traffic is blocked as a result. What is this behaviour called?',
      choices: ['Fail-open', 'Fail-closed', 'Failover', 'Fault tolerance'],
      answer: 1,
      explanation: 'Fail-closed protects confidentiality at the cost of availability. Fail-open does the opposite and keeps traffic flowing unprotected. Which one you want depends entirely on what the system does.',
    },

    // ---- 3.3 Data protection ----
    {
      id: 'e-3-3-a', domain: '3.0', topic: 'data-states', objective: '3.3',
      question: 'Which state of data is hardest to protect?',
      choices: ['At rest', 'In transit', 'In use', 'Archived'],
      answer: 2,
      explanation: 'In use, because the data has to be decrypted in memory for the application to work with it. At rest gets disk encryption and in transit gets TLS, both well solved.',
    },
    {
      id: 'e-3-3-b', domain: '3.0', topic: 'data-protection', objective: '3.3',
      question: 'What does data sovereignty mean?',
      choices: [ 'Data must be encrypted at rest', 'Data is owned by whoever created it','Only the data owner may grant access', 'Data is subject to the laws of the country it is physically stored in'],
      answer: 3,
      explanation: 'Where the bytes physically sit decides whose law applies. That is why cloud region choice is a compliance decision, not just a latency one.',
    },
    {
      id: 'e-3-3-c', domain: '3.0', topic: 'data-protection', objective: '3.3',
      question: 'Replacing a credit card number with an unrelated substitute value stored in a separate vault is called what?',
      choices: [ 'Tokenization', 'Hashing', 'Encryption','Masking'],
      answer: 0,
      explanation: 'Tokenization. The token has no mathematical relationship to the original, and the real value lives somewhere else entirely. That is what pulls systems out of PCI scope.',
    },

    // ---- 3.4 Resilience ----
    {
      id: 'e-3-4-a', domain: '3.0', topic: 'resilience', objective: '3.4',
      question: 'Which recovery site is fully equipped and running with live data?',
      choices: [ 'Warm site', 'Hot site', 'Mobile site','Cold site'],
      answer: 1,
      explanation: 'A hot site fails over in minutes and costs the most. A cold site is an empty room with power and takes weeks. Warm sits between: hardware is ready but data needs restoring.',
    },
    {
      id: 'e-3-4-b', domain: '3.0', topic: 'backups', objective: '3.4',
      question: 'Which backup type copies everything changed since the last FULL backup?',
      choices: [ 'Journaling','Incremental', 'Differential', 'Snapshot'],
      answer: 2,
      explanation: 'Differential grows every day because it always measures back to the last full. Restoring needs just two sets: the full plus the newest differential. Incremental measures since the last backup of any kind.',
    },
    {
      id: 'e-3-4-c', domain: '3.0', topic: 'resilience', objective: '3.4',
      question: 'Does RAID count as a backup?',
      choices: [ 'Yes, if you use RAID 5 or higher', 'No, RAID is only for performance','Yes, it keeps a second copy of everything', 'No, it protects availability but replicates deletions and corruption instantly'],
      answer: 3,
      explanation: 'RAID survives a dead disk. It happily mirrors a deletion, a corruption, or a ransomware encryption across every disk the moment it happens. Availability, not recoverability.',
    },

    // ---- 4.1 Securing computing resources ----
    {
      id: 'e-4-1-a', domain: '4.0', topic: 'hardening', objective: '4.1',
      question: 'What is a secure baseline?',
      choices: [ 'A documented known-good configuration you deploy from and maintain', 'The result of a vulnerability scan', 'The lowest acceptable security budget','The minimum password length'],
      answer: 0,
      explanation: 'Establish it, deploy it, then maintain it. That last step is why baselines matter: configuration drift pulls systems away from the standard over time, and the baseline is what you measure the drift against.',
    },
    {
      id: 'e-4-1-b', domain: '4.0', topic: 'wireless-security', objective: '4.1',
      question: 'WPA3-Personal replaces the WPA2 four-way handshake with what?',
      choices: ['TKIP', 'Simultaneous Authentication of Equals (SAE)', 'RADIUS', 'WEP with longer keys'],
      answer: 1,
      explanation: 'SAE is a Diffie-Hellman derived exchange, so the session key is generated on each device instead of derived from a captured handshake. That kills offline dictionary attacks and gives perfect forward secrecy.',
    },
    {
      id: 'e-4-1-c', domain: '4.0', topic: 'wireless-security', objective: '4.1',
      question: 'In 802.1X, what is the role of the RADIUS server?',
      choices: ['Supplicant', 'Authenticator', 'Authentication server', 'Certificate authority'],
      answer: 2,
      explanation: 'Three roles: the client is the supplicant, the switch or access point is the authenticator that holds the port closed, and the RADIUS server is the authentication server that actually validates the credentials.',
    },
    {
      id: 'e-4-1-d', domain: '4.0', topic: 'mobile-security', objective: '4.1',
      question: 'Which mobile deployment model uses a device the employee owns personally?',
      choices: [ 'MDM','COPE', 'CYOD', 'BYOD'],
      answer: 3,
      explanation: 'BYOD is the employee own device and the hardest to control. COPE is company-owned and personally enabled, CYOD is company-owned from an approved list. Ownership is what separates them, and MDM is the tool that enforces policy on any of them.',
    },
    {
      id: 'e-4-1-e', domain: '4.0', topic: 'application-security', objective: '4.1',
      question: 'What does static code analysis do?',
      choices: [ 'Examines source code for flaws without executing it', 'Sends malformed input to find crashes', 'Signs the finished binary','Runs the application and watches its behaviour'],
      answer: 0,
      explanation: 'Static means the code is read, not run. Dynamic analysis and fuzzing run it. Code signing is a separate thing again: it proves who published the code and that it has not been altered since.',
    },

    // ---- 4.2 Asset management ----
    {
      id: 'e-4-2-a', domain: '4.0', topic: 'asset-management', objective: '4.2',
      question: 'What is the difference between sanitization and destruction?',
      choices: ['They are the same thing', 'Sanitization makes data unrecoverable but keeps the hardware usable, destruction ends the hardware', 'Sanitization is for paper, destruction is for disks', 'Destruction is reversible'],
      answer: 1,
      explanation: 'Sanitize and you can redeploy or sell the drive. Destroy and the media is gone: shredded, pulverized, incinerated. Certification is the third-party paperwork proving one of them actually happened.',
    },
    {
      id: 'e-4-2-b', domain: '4.0', topic: 'asset-management', objective: '4.2',
      question: 'Why does an accurate asset inventory matter for security?',
      choices: [ 'It speeds up the network','It reduces licensing costs', 'You cannot patch, monitor, or decommission something you do not know exists', 'It is required for a backup'],
      answer: 2,
      explanation: 'Unknown assets are unpatched and unmonitored by definition. Enumeration and tracking are the unglamorous work that makes every other control actually apply to everything.',
    },

    // ---- 4.3 Vulnerability management ----
    {
      id: 'e-4-3-a', domain: '4.0', topic: 'vulnerability-management', objective: '4.3',
      question: 'A scanner reports a vulnerability that does not actually exist on the system. What is this?',
      choices: [ 'True positive', 'True negative','False negative', 'False positive'],
      answer: 3,
      explanation: 'A false positive wastes time. A false negative is the dangerous one: a real vulnerability the scan missed entirely. Credentialed scans cut false positives because the scanner can check versions directly instead of guessing from a banner.',
    },
    {
      id: 'e-4-3-b', domain: '4.0', topic: 'vulnerability-management', objective: '4.3',
      question: 'What does a CVE identifier give you?',
      choices: [ 'A unique reference number for one specific publicly known vulnerability', 'A patch for the vulnerability', 'A list of affected customers','A severity score from 0 to 10'],
      answer: 0,
      explanation: 'CVE is the name, CVSS is the score. They travel together and get mixed up constantly, so keep them separate: one identifies, the other rates.',
    },

    // ---- 4.4 Alerting and monitoring ----
    {
      id: 'e-4-4-a', domain: '4.0', topic: 'siem-soar', objective: '4.4',
      question: 'What is the main job of a SIEM?',
      choices: ['Automatically remediating incidents', 'Collecting and correlating logs from across the environment, then alerting', 'Blocking malicious traffic inline', 'Encrypting log files'],
      answer: 1,
      explanation: 'Aggregate, correlate, alert. A human decides what to do with the alert. If the scenario describes automated multi-step response with no analyst, that is SOAR.',
    },
    {
      id: 'e-4-4-b', domain: '4.0', topic: 'siem-soar', objective: '4.4',
      question: 'A monitoring rule generates hundreds of harmless alerts a day, so analysts start ignoring it. What is the fix called?',
      choices: [ 'Quarantine', 'Archiving','Alert tuning', 'Log aggregation'],
      answer: 2,
      explanation: 'Alert tuning adjusts the thresholds and conditions so the alerts that fire are worth reading. Alert fatigue is a real security failure: the one that mattered gets ignored with the rest.',
    },

    // ---- 4.5 Enterprise capabilities ----
    {
      id: 'e-4-5-a', domain: '4.0', topic: 'email-security', objective: '4.5',
      question: 'Which email record tells receiving servers what to do with messages that fail authentication?',
      choices: [ 'MX','SPF', 'DKIM', 'DMARC'],
      answer: 3,
      explanation: 'DMARC sits on top of SPF and DKIM and sets the policy: none, quarantine, or reject, plus reporting. SPF lists who may send, DKIM signs the message. All three are DNS TXT records.',
    },
    {
      id: 'e-4-5-b', domain: '4.0', topic: 'endpoint-security', objective: '4.5',
      question: 'What does File Integrity Monitoring do?',
      choices: [ 'Alerts when a monitored file changes unexpectedly', 'Backs up files on a schedule', 'Scans files for malware signatures','Encrypts important files'],
      answer: 0,
      explanation: 'FIM hashes important files and tells you when one changes. It protects integrity, and it is how you catch a modified system binary or an unauthorized config change.',
    },
    {
      id: 'e-4-5-c', domain: '4.0', topic: 'secure-protocols', objective: '4.5',
      question: 'An audit finds LDAP running on TCP 389. What should it be changed to?',
      choices: [ 'SLDAP on TCP 389','LDAPS on TCP 636', 'LDAPS on TCP 443', 'LDAP on TCP 88'],
      answer: 1,
      explanation: '389 to 636 is one of the swaps worth knowing cold. A cleartext LDAP bind exposes directory credentials, which on an Active Directory network means domain credentials.',
    },

    // ---- 4.6 IAM ----
    {
      id: 'e-4-6-a', domain: '4.0', topic: 'authentication', objective: '4.6',
      question: 'A user enters a password and then a code from an app on their phone. Which factors are in use?',
      choices: [ 'Something you have and somewhere you are', 'Two instances of something you know','Something you know and something you have', 'Something you know and something you are'],
      answer: 2,
      explanation: 'Password is something you know, the phone is something you have. Two different categories makes it real MFA. A password plus a security question would be two of the same category, which is not.',
    },
    {
      id: 'e-4-6-b', domain: '4.0', topic: 'access-control-models', objective: '4.6',
      question: 'In which access control model does the data owner decide who gets access?',
      choices: [ 'Role-Based Access Control', 'Attribute-Based Access Control','Mandatory Access Control', 'Discretionary Access Control'],
      answer: 3,
      explanation: 'DAC. Standard file and share permissions work this way. MAC is the opposite: the system enforces labels and clearances and nobody, including an administrator, can override it.',
    },
    {
      id: 'e-4-6-c', domain: '4.0', topic: 'federation-sso', objective: '4.6',
      question: 'OAuth is a protocol for what, specifically?',
      choices: [ 'Authorization', 'Encryption', 'Accounting','Authentication'],
      answer: 0,
      explanation: 'OAuth delegates authorization: it lets one app act on a resource for you without handing over your password. The authentication layer built on top of it is OpenID Connect. This distinction gets tested.',
    },
    {
      id: 'e-4-6-d', domain: '4.0', topic: 'access-control-models', objective: '4.6',
      question: 'What is just-in-time permission in a privileged access management system?',
      choices: ['Permissions granted permanently at hire', 'Elevated rights granted only for the moment they are needed, then removed', 'Permissions that expire once a year', 'Access granted only during business hours'],
      answer: 1,
      explanation: 'Nobody walks around holding admin all day. You request it, you get it briefly, it goes away. Related PAM ideas are password vaulting and ephemeral credentials.',
    },

    // ---- 4.7 Automation ----
    {
      id: 'e-4-7-a', domain: '4.0', topic: 'automation', objective: '4.7',
      question: 'What is a guard rail in the context of security automation?',
      choices: [ 'A rate limit on API calls','A physical barrier in the data centre', 'An automated check that stops a non-compliant action before it happens', 'A backup of the automation scripts'],
      answer: 2,
      explanation: 'Guard rails keep people inside policy automatically, like refusing to deploy a storage container that is publicly readable. The value is that the control applies every time without anyone remembering it.',
    },
    {
      id: 'e-4-7-b', domain: '4.0', topic: 'automation', objective: '4.7',
      question: 'Which of these is a genuine DOWNSIDE of security automation?',
      choices: [ 'It reduces reaction time', 'It scales with the organization','It enforces baselines consistently', 'It becomes a single point of failure and adds technical debt'],
      answer: 3,
      explanation: 'The exam tests the costs too, not just the wins. Complexity, cost, ongoing supportability, technical debt, and the automation itself becoming a single point of failure are all listed in the objectives.',
    },

    // ---- 4.8 Incident response ----
    {
      id: 'e-4-8-a', domain: '4.0', topic: 'incident-response', objective: '4.8',
      question: 'Put the CompTIA incident response phases in order.',
      choices: [
        'Preparation, Detection, Analysis, Containment, Eradication, Recovery, Lessons Learned',
        'Preparation, Containment, Detection, Eradication, Recovery, Lessons Learned',
        'Detection, Analysis, Preparation, Recovery, Containment, Lessons Learned',
        'Detection, Preparation, Containment, Recovery, Eradication, Lessons Learned'],
      answer: 0,
      explanation: 'Two things trip people up. Preparation comes before anything happens, and containment always comes before eradication. Stop the bleeding first, then remove the cause.',
    },
    {
      id: 'e-4-8-b', domain: '4.0', topic: 'incident-response', objective: '4.8',
      question: 'What is threat hunting?',
      choices: ['Waiting for alerts and investigating them', 'Proactively searching for attackers who have not triggered an alert', 'Scanning for missing patches', 'Testing your own systems with exploits'],
      answer: 1,
      explanation: 'Hunting assumes something already got in quietly and goes looking, rather than waiting for a rule to fire. It is the answer whenever a question stresses "proactive" and "no alert was generated".',
    },

    // ---- 4.9 Investigation data sources ----
    {
      id: 'e-4-9-a', domain: '4.0', topic: 'forensics', objective: '4.9',
      question: 'Following order of volatility, what should you collect first from a running system?',
      choices: [ 'Printed reports','A full disk image', 'The contents of RAM', 'Archived backup tapes'],
      answer: 2,
      explanation: 'Most fleeting first: CPU registers and cache, then RAM, then temp files and swap, then disk, then remote logs, then archives. Pull the plug and everything above disk is gone permanently.',
    },
    {
      id: 'e-4-9-b', domain: '4.0', topic: 'forensics', objective: '4.9',
      question: 'What is a packet capture most useful for in an investigation?',
      choices: [ 'Listing installed software', 'Recovering encrypted passwords','Showing which files were deleted', 'Showing the actual content and timing of network traffic'],
      answer: 3,
      explanation: 'A PCAP is the raw traffic. It answers what actually crossed the wire and when, which log summaries cannot. The catch is volume: you rarely have full capture for the window you care about.',
    },

    // ---- 5.1 Governance ----
    {
      id: 'e-5-1-a', domain: '5.0', topic: 'governance', objective: '5.1',
      question: '"Passwords must be at least 14 characters." Is this a policy, standard, procedure, or guideline?',
      choices: [ 'Standard', 'Procedure', 'Guideline','Policy'],
      answer: 0,
      explanation: 'A standard, because it is a specific measurable requirement. The policy would say passwords must be strong. If you can audit it with a number, it is a standard.',
    },
    {
      id: 'e-5-1-b', domain: '5.0', topic: 'governance', objective: '5.1',
      question: 'Who is the data custodian?',
      choices: ['The business leader accountable for the data', 'The technical staff who store, back up, and protect the data day to day', 'The person the data is about', 'The regulator'],
      answer: 1,
      explanation: 'The custodian or steward is hands on the systems. The owner is the accountable business leader who decides classification and who gets access. The subject is the person the data describes.',
    },

    // ---- 5.2 Risk management ----
    {
      id: 'e-5-2-a', domain: '5.0', topic: 'risk-management', objective: '5.2',
      question: 'An asset is worth $50,000. A flood would destroy 40 percent of it, and floods happen about once every 5 years. What is the ALE?',
      choices: [ '$10,000', '$100,000','$4,000', '$20,000'],
      answer: 2,
      explanation: 'SLE = AV x EF = 50,000 x 0.4 = 20,000. ARO = once every 5 years = 0.2. ALE = 20,000 x 0.2 = 4,000. The trap is reading "once every 5 years" as an ARO of 5 instead of 0.2.',
    },
    {
      id: 'e-5-2-b', domain: '5.0', topic: 'risk-management', objective: '5.2',
      question: 'Buying cyber insurance is an example of which risk strategy?',
      choices: [ 'Acceptance','Avoidance', 'Mitigation', 'Transference'],
      answer: 3,
      explanation: 'Transference moves the financial impact elsewhere. Note it does not remove the risk: the breach can still happen, and reputational damage does not transfer with the money.',
    },
    {
      id: 'e-5-2-c', domain: '5.0', topic: 'risk-management', objective: '5.2',
      question: 'What does a risk register contain?',
      choices: [ 'Identified risks with their owners, scores, and treatment decisions', 'The incident response plan', 'A log of security alerts','A list of every asset the company owns'],
      answer: 0,
      explanation: 'The register is the working document for risk: what the risk is, who owns it, how likely and how bad, and what you decided to do. Key risk indicators and risk thresholds live here too.',
    },

    // ---- 5.3 Third-party risk ----
    {
      id: 'e-5-3-a', domain: '5.0', topic: 'third-party-risk', objective: '5.3',
      question: 'Which agreement sets measurable performance targets with consequences for missing them?',
      choices: ['MOU', 'SLA', 'NDA', 'BPA'],
      answer: 1,
      explanation: 'An SLA carries the numbers and the penalties. An MOU states intent and is usually not binding, an NDA covers confidentiality, and a BPA sets out how two partners share responsibility and profit.',
    },
    {
      id: 'e-5-3-b', domain: '5.0', topic: 'third-party-risk', objective: '5.3',
      question: 'What is a right-to-audit clause?',
      choices: [ 'A government inspection power','Permission for the vendor to audit you', 'A contractual right for you to inspect the vendor security controls', 'A requirement to publish audit results'],
      answer: 2,
      explanation: 'It gives you the contractual standing to go and look rather than take the vendor word for it. Without it, you are limited to questionnaires and whatever evidence they volunteer.',
    },

    // ---- 5.4 Compliance ----
    {
      id: 'e-5-4-a', domain: '5.0', topic: 'compliance-privacy', objective: '5.4',
      question: 'Under privacy regulation, who determines the purposes and means of processing personal data?',
      choices: [ 'Data subject', 'Data custodian','Data processor', 'Data controller'],
      answer: 3,
      explanation: 'The controller decides why and how. The processor only acts on the controller instructions and is usually the vendor. The subject is the person the data is about.',
    },
    {
      id: 'e-5-4-b', domain: '5.0', topic: 'compliance-privacy', objective: '5.4',
      question: 'Which of these is a possible consequence of non-compliance?',
      choices: ['Loss of operating license', 'Faster audits', 'Reduced insurance premiums', 'Automatic certification'],
      answer: 0,
      explanation: 'The objectives list fines, sanctions, reputational damage, loss of license, and contractual impacts. Losing the license to operate is the one that ends the business rather than costing it money.',
    },

    // ---- 5.5 Audits and assessments ----
    {
      id: 'e-5-5-a', domain: '5.0', topic: 'audits-pentest', objective: '5.5',
      question: 'In an unknown environment penetration test, what does the tester start with?',
      choices: ['Full network diagrams and credentials', 'Nothing beyond what an outside attacker could find', 'Source code access', 'A list of known vulnerabilities'],
      answer: 1,
      explanation: 'Unknown environment is the current name for black box. It is the most realistic and the slowest, because reconnaissance starts from zero. Known environment is white box, partially known is gray.',
    },
    {
      id: 'e-5-5-b', domain: '5.0', topic: 'audits-pentest', objective: '5.5',
      question: 'What separates passive reconnaissance from active?',
      choices: [ 'Passive uses automated tools only','Passive is done by an insider', 'Passive gathers information without touching the target systems', 'Passive is always illegal'],
      answer: 2,
      explanation: 'Passive means public sources: DNS records, job postings, social media, breach dumps. Active means you actually contact the target, like scanning, and that is what shows up in their logs.',
    },

    // ---- 5.6 Security awareness ----
    {
      id: 'e-5-6-a', domain: '5.0', topic: 'security-awareness', objective: '5.6',
      question: 'What is the point of running a simulated phishing campaign against your own staff?',
      choices: [ 'To satisfy a firewall requirement', 'To test the email server capacity','To discipline people who click', 'To measure susceptibility and target training where it is needed'],
      answer: 3,
      explanation: 'Measurement and targeted training. Programs that punish clickers stop people reporting, which is the opposite of what you want. Reporting rate is the healthier metric to chase.',
    },
    {
      id: 'e-5-6-b', domain: '5.0', topic: 'security-awareness', objective: '5.6',
      question: 'Which behaviour is the most useful early warning of an insider threat?',
      choices: [ 'Accessing large amounts of data unrelated to their role, at unusual hours', 'Using a password manager', 'Requesting a new laptop','Working from home'],
      answer: 0,
      explanation: 'Anomalous behaviour recognition is about the pattern shifting: unusual volume, unusual data, unusual time. User behaviour analytics exists to spot exactly this.',
    },
  ] as Draft[]
).map(asDifficulty('easy'));

// ---------------------------------------------------------------------------
// MEDIUM: scenario questions in the shape the real exam uses. A short
// situation, four defensible options, one best fit.
// ---------------------------------------------------------------------------
export const MEDIUM_QUIZ: QuizQuestion[] = (
  [
    {
      id: 'm-1-1-a', domain: '1.0', topic: 'control-types', objective: '1.1',
      question: 'A hospital runs imaging software on an operating system the vendor no longer patches. The device cannot be replaced this year, so the team isolates it on its own VLAN with tightly restricted access. What kind of control is the isolation?',
      choices: [ 'Corrective', 'Compensating', 'Detective','Preventive'],
      answer: 1,
      explanation: 'The proper control, patching, is impossible, so something else stands in for it. That is the definition of compensating. Whenever a scenario says the real fix cannot be applied and then describes a workaround, this is the answer.',
    },
    {
      id: 'm-1-3-a', domain: '1.0', topic: 'change-management', objective: '1.3',
      question: 'A firewall change is approved and scheduled, but nobody documented how to reverse it. It goes live at 2 a.m. and takes down the payment system. Which change management element was missing?',
      choices: [ 'Stakeholder approval','Impact analysis', 'Backout plan', 'Maintenance window'],
      answer: 2,
      explanation: 'They had approval and a window. What they did not have was a documented way back to the last known good state, which is the backout plan. Impact analysis would have predicted the risk, but the question is about recovering from it.',
    },
    {
      id: 'm-1-4-a', domain: '1.0', topic: 'symmetric-asymmetric', objective: '1.4',
      question: 'A security team wants recorded encrypted traffic to stay unreadable even if the server private key is stolen years later. What do they need?',
      choices: [ 'Certificate pinning', 'A wildcard certificate','Longer RSA keys', 'Perfect forward secrecy with ephemeral key exchange'],
      answer: 3,
      explanation: 'Perfect forward secrecy generates a unique ephemeral session key per session, so the long-term private key cannot decrypt past traffic. Without it, "harvest now, decrypt later" works exactly as the name suggests.',
    },
    {
      id: 'm-2-1-a', domain: '2.0', topic: 'threat-actors', objective: '2.1',
      question: 'An attack shows deep funding, custom malware nobody has seen before, and a foothold that went unnoticed for eight months. There was no ransom demand and no data sold. Who is the most likely actor?',
      choices: [ 'Nation-state', 'Hacktivist', 'Unskilled attacker','Organized crime'],
      answer: 0,
      explanation: 'Custom tooling, long dwell time, and no attempt to monetize points at espionage. Organized crime wants a payout and moves faster. A hacktivist wants the attack to be seen.',
    },
    {
      id: 'm-2-2-a', domain: '2.0', topic: 'social-engineering', objective: '2.2',
      question: 'An attacker compromises an industry news site that engineers at a target company read daily, and plants an exploit kit there. Which technique is this?',
      choices: ['Whaling', 'Watering hole attack', 'Typosquatting', 'Pretexting'],
      answer: 1,
      explanation: 'Poisoning a site the victims already trust and visit anyway is a watering hole. The attacker never contacts the victim, which is what separates it from every kind of phishing.',
    },
    {
      id: 'm-2-3-a', domain: '2.0', topic: 'vulnerability-types', objective: '2.3',
      question: 'An application checks that a user may open a file, and then opens it. An attacker swaps the file for a symbolic link in the gap between those two steps. What class of flaw is this?',
      choices: [ 'Memory injection','Buffer overflow', 'Race condition', 'Directory traversal'],
      answer: 2,
      explanation: 'A gap between checking and using is a race condition, specifically TOCTOU, time of check to time of use. Directory traversal uses path notation to escape a folder, and a buffer overflow writes past allocated memory.',
    },
    {
      id: 'm-2-4-a', domain: '2.0', topic: 'password-attacks', objective: '2.4',
      question: 'Authentication logs show a single failed login against each of about 3,000 accounts over four hours, all using the same password string. No account reached its lockout threshold. What is happening?',
      choices: [ 'Brute force', 'Rainbow table attack','Credential stuffing', 'Password spraying'],
      answer: 3,
      explanation: 'One guess spread across many accounts, deliberately under the lockout limit. Credential stuffing would use a different password per account because it replays real pairs from a breach. Brute force hammers one account.',
    },
    {
      id: 'm-2-4-b', domain: '2.0', topic: 'network-attacks', objective: '2.4',
      question: 'Users report being sent to a convincing fake login page even though they typed the correct domain. The corporate resolver returns an attacker-controlled address for that domain. What happened?',
      choices: [ 'DNS poisoning', 'Session hijacking', 'Evil twin','ARP poisoning'],
      answer: 0,
      explanation: 'The name resolved to the wrong address, so the attack is against DNS. ARP poisoning works on MAC addresses inside one segment and would not change what the resolver returns. An evil twin is wireless.',
    },
    {
      id: 'm-2-4-c', domain: '2.0', topic: 'wireless-attacks', objective: '2.4',
      question: 'Visitors report connecting to the company guest network in the lobby, but their traffic is being intercepted. A wireless scan finds a second access point broadcasting the identical SSID from an unrecognized radio. What is this?',
      choices: ['Rogue access point', 'Evil twin', 'War driving', 'Bluesnarfing'],
      answer: 1,
      explanation: 'The SSID is deliberately cloned to lure clients, which makes it an evil twin. A rogue AP is simply an unauthorized AP on your network, usually installed by a well-meaning employee, with no impersonation.',
    },
    {
      id: 'm-2-5-a', domain: '2.0', topic: 'mitigations', objective: '2.5',
      question: 'A manufacturer has hundreds of identical industrial controllers that must never run anything except one vendor application. Which mitigation fits best?',
      choices: [ 'Daily vulnerability scanning','Antivirus with weekly signature updates', 'Application allow listing', 'A stronger password policy'],
      answer: 2,
      explanation: 'A fixed, unchanging workload is the ideal case for allow listing: permit the one application and deny everything else by default. Signature-based antivirus only stops what it already knows about.',
    },
    {
      id: 'm-3-1-a', domain: '3.0', topic: 'cloud-models', objective: '3.1',
      question: 'A company moves to SaaS email. A misconfigured sharing setting exposes internal documents publicly. Under the shared responsibility model, whose failure is this?',
      choices: [ 'Shared equally', 'Nobody, it is an accepted SaaS risk','The provider, they run the platform', 'The customer, configuration and access are always theirs'],
      answer: 3,
      explanation: 'Even in SaaS, your data, your accounts, and your configuration stay yours. The provider owns the platform, the hardware, and the patching. Configuration mistakes are on the customer in every model.',
    },
    {
      id: 'm-3-2-a', domain: '3.0', topic: 'ids-ips', objective: '3.2',
      question: 'A team wants visibility into attacks against a production trading system, with zero chance of the security device itself causing an outage. What should they deploy?',
      choices: [ 'An IDS fed from a SPAN port', 'A web application firewall in blocking mode', 'A next-generation firewall','An inline IPS'],
      answer: 0,
      explanation: 'Out of band means the traffic already passed, so a false positive cannot break anything. That is the trade: you get detection and alerting, not prevention. Anything inline can take production down.',
    },
    {
      id: 'm-3-3-a', domain: '3.0', topic: 'data-protection', objective: '3.3',
      question: 'A retailer wants to remove card numbers from its own systems while still being able to charge repeat customers. Which technique fits best?',
      choices: ['Data masking', 'Tokenization', 'Full disk encryption', 'Hashing'],
      answer: 1,
      explanation: 'Tokenization swaps the card number for a meaningless token, with the real value in a separate vault, so the merchant drops out of most PCI scope. Masking only hides characters for display, and hashing is one way so you could not charge the card again.',
    },
    {
      id: 'm-3-4-a', domain: '3.0', topic: 'resilience', objective: '3.4',
      question: 'An organization wants to validate its disaster recovery plan without disrupting production or committing significant staff time. Which test fits?',
      choices: [ 'Full interruption test','Failover test', 'Tabletop exercise', 'Parallel processing test'],
      answer: 2,
      explanation: 'A tabletop is a discussion. People walk through the plan in a room, nothing technical moves, so there is no production risk and the cost is low. Full interruption is the opposite end of the scale.',
    },
    {
      id: 'm-4-1-a', domain: '4.0', topic: 'wireless-security', objective: '4.1',
      question: 'A company wants each employee to authenticate to the corporate wireless with their own domain credentials instead of a shared passphrase everyone knows. What should they deploy?',
      choices: [ 'MAC address filtering', 'A hidden SSID','WPA3-Personal with a longer pre-shared key', 'WPA3-Enterprise with 802.1X and a RADIUS server'],
      answer: 3,
      explanation: 'Individual credentials on wireless means enterprise mode: 802.1X with a RADIUS server as the authentication server. A shared passphrase cannot identify a person, and MAC filtering plus a hidden SSID are trivially bypassed.',
    },
    {
      id: 'm-4-1-b', domain: '4.0', topic: 'mobile-security', objective: '4.1',
      question: 'Staff use their own phones for work email. Security wants to wipe company data if a phone is lost, without touching personal photos. What supports this?',
      choices: [ 'MDM with containerization for corporate data', 'A stronger device passcode policy', 'Disabling Bluetooth','Full device encryption'],
      answer: 0,
      explanation: 'BYOD needs a boundary between company data and personal data. MDM containerization puts corporate content in its own managed space so a selective wipe removes only that.',
    },
    {
      id: 'm-4-2-a', domain: '4.0', topic: 'asset-management', objective: '4.2',
      question: 'A company is retiring 200 laptops and plans to donate them to a school. What should happen to the drives?',
      choices: ['Physical destruction of every drive', 'Sanitization to a recognized standard, with certification', 'A quick format before handover', 'Delete the user profiles and hand them over'],
      answer: 1,
      explanation: 'Donation means the hardware must survive, so sanitize rather than destroy, and get certification as evidence. A quick format leaves the data trivially recoverable, so it is not sanitization.',
    },
    {
      id: 'm-4-3-a', domain: '4.0', topic: 'vulnerability-management', objective: '4.3',
      question: 'A scanner reports a critical finding on a server. Investigation shows the affected service is not installed at all. How should this be recorded?',
      choices: [ 'True negative','True positive', 'False positive', 'False negative'],
      answer: 2,
      explanation: 'The scanner alarmed on something that is not there. A false negative is the dangerous one: a real vulnerability the scan missed. Credentialed scans reduce false positives because the scanner checks versions directly instead of guessing from a banner.',
    },
    {
      id: 'm-4-3-b', domain: '4.0', topic: 'vulnerability-management', objective: '4.3',
      question: 'Two findings both score 9.8 on CVSS. One is on an isolated lab machine, the other on the public payment gateway. What should drive the remediation order?',
      choices: [ 'Whichever is easier to patch', 'The age of each finding','The CVSS score, they are equal so order does not matter', 'Environmental variables and business impact'],
      answer: 3,
      explanation: 'CVSS rates the vulnerability, not your environment. Exposure, data sensitivity, and business impact are what turn an equal score into an unequal priority. That context is exactly why risk analysis exists alongside scanning.',
    },
    {
      id: 'm-4-4-a', domain: '4.0', topic: 'siem-soar', objective: '4.4',
      question: 'When an endpoint is flagged as compromised, the platform automatically isolates the host, opens a ticket, and submits the file hash for analysis, with no analyst action. What is doing this?',
      choices: [ 'SOAR', 'DLP', 'An EDR signature update','SIEM'],
      answer: 0,
      explanation: 'A multi-step playbook running on its own is SOAR. A SIEM collects and correlates logs and raises the alert, but a human decides what happens next.',
    },
    {
      id: 'm-4-5-a', domain: '4.0', topic: 'data-protection', objective: '4.5',
      question: 'An employee attaches a spreadsheet of customer records to a personal webmail message. The upload is blocked and a security alert is generated. Which control did this?',
      choices: ['Network Access Control', 'Data Loss Prevention', 'Intrusion Detection System', 'Web Application Firewall'],
      answer: 1,
      explanation: 'The device was already trusted and connected. What got stopped was sensitive content on its way out, which is DLP. NAC acts at connection time, before any of this. If data is leaving, think DLP.',
    },
    {
      id: 'm-4-5-b', domain: '4.0', topic: 'secure-protocols', objective: '4.5',
      question: 'A scan reports network switches responding to SNMP with the community string "public". What is the correct remediation?',
      choices: [
        'Disable SNMP entirely on all devices',
        'Change the community string to something complex and stay on SNMPv2c',
        'Move to SNMPv3 with authentication and encryption',
        'Move SNMP from UDP 161 to TCP 161'],
      answer: 2,
      explanation: 'v1 and v2c send the community string in cleartext, so a stronger string still crosses the wire readable. v3 adds real authentication and encryption. The port does not change, which is the detail worth remembering. Disabling SNMP would break monitoring, so it is not the best answer.',
    },
    {
      id: 'm-4-6-a', domain: '4.0', topic: 'access-control-models', objective: '4.6',
      question: 'Files carry classification labels and users carry clearances. The system compares them to decide access, and no administrator can grant an exception. Which model is in use?',
      choices: [ 'Attribute-Based Access Control','Discretionary Access Control', 'Role-Based Access Control', 'Mandatory Access Control'],
      answer: 3,
      explanation: 'Labels plus clearances, enforced by the system, with nobody able to override. That is MAC, used in government and in SELinux. If the owner could grant access it would be DAC; if job titles drove it, RBAC.',
    },
    {
      id: 'm-4-6-b', domain: '4.0', topic: 'access-control-models', objective: '4.6',
      question: 'A company grants access to a finance app only when the request comes from a managed device, on the corporate network, during business hours. Which model best describes this?',
      choices: [ 'Attribute-Based Access Control', 'Mandatory Access Control', 'Rule-Based Access Control','Role-Based Access Control'],
      answer: 0,
      explanation: 'Several attributes evaluated together at request time is ABAC. RBAC would grant purely on job function and ignore device, network, and time. Rule-based is the close distractor, but CompTIA wants ABAC when multiple attributes combine.',
    },
    {
      id: 'm-4-6-c', domain: '4.0', topic: 'authentication', objective: '4.6',
      question: 'An employee changes departments. Six months later an audit finds they still hold every permission from their old role plus the new ones. What is this called, and what prevents it?',
      choices: [
        'Privilege escalation, prevented by MFA',
        'Permission creep, prevented by recurring access reviews and attestation',
        'Shadow IT, prevented by asset inventory',
        'Insider threat, prevented by background checks'],
      answer: 1,
      explanation: 'Permissions accumulate as people move and nobody removes the old ones. Recurring access reviews with manager attestation are the control. It is not escalation, because nothing was exploited: the access was granted legitimately and never cleaned up.',
    },
    {
      id: 'm-4-7-a', domain: '4.0', topic: 'automation', objective: '4.7',
      question: 'A security team automates new-hire account creation, group membership, and mailbox setup. Six months later nobody remembers how the script works and its author has left. What risk does this illustrate?',
      choices: [ 'Excessive privilege', 'Data sovereignty','Single point of failure and ongoing supportability', 'Insider threat'],
      answer: 2,
      explanation: 'The objectives name this directly: complexity, technical debt, ongoing supportability, and the automation becoming a single point of failure. Automation is not free, and unowned automation is its own risk.',
    },
    {
      id: 'm-4-8-a', domain: '4.0', topic: 'incident-response', objective: '4.8',
      question: 'Malware is confirmed on twelve workstations and is spreading over the network. Which action comes next?',
      choices: [ 'Write the lessons learned report', 'Restore the machines from last night backups','Reimage all twelve machines immediately', 'Isolate the affected machines from the network'],
      answer: 3,
      explanation: 'Containment before eradication, every time. Stop the spread first. Reimaging is eradication and restoring is recovery, and doing either first destroys the evidence you need to work out how it started.',
    },
    {
      id: 'm-4-9-a', domain: '4.0', topic: 'forensics', objective: '4.9',
      question: 'An investigator documents every person who handled a seized drive, with dates, times, and signatures. What does this establish?',
      choices: [ 'Chain of custody', 'Non-repudiation', 'Due diligence','Legal hold'],
      answer: 0,
      explanation: 'An unbroken record of who had the evidence and when. A gap in it can make the evidence inadmissible. A legal hold is the earlier instruction to stop destroying relevant data.',
    },
    {
      id: 'm-4-9-b', domain: '4.0', topic: 'forensics', objective: '4.9',
      question: 'During an investigation the team finds the security event log on a compromised server is empty for the three days in question. What does this most likely indicate?',
      choices: ['The server was offline', 'An attacker cleared the logs to cover their tracks', 'Logging was never enabled', 'The logs rotated normally'],
      answer: 1,
      explanation: 'Missing logs over exactly the window of interest is itself an indicator of compromise. It is also the argument for shipping logs off the host in real time, because an attacker cannot clear what already left.',
    },
    {
      id: 'm-5-1-a', domain: '5.0', topic: 'governance', objective: '5.1',
      question: 'A document reads: "Consider using a passphrase of unrelated words, which users tend to remember more easily." What kind of document is this?',
      choices: [ 'Standard', 'Procedure', 'Guideline','Policy'],
      answer: 2,
      explanation: 'The word "consider" makes it advisory, and guidelines are the only optional one of the four. Policies, standards, and procedures are all mandatory.',
    },
    {
      id: 'm-5-2-a', domain: '5.0', topic: 'risk-management', objective: '5.2',
      question: 'After an outage, the business states it can tolerate losing no more than 30 minutes of transactions. Which metric does this define, and what should change?',
      choices: [
        'MTTR, so hire more staff',
        'MTBF, so replace the hardware',
        'RTO, so move to a hot site',
        'RPO, so increase backup or replication frequency'],
      answer: 3,
      explanation: 'Tolerable data loss is RPO, and the lever is how often you capture data. RTO would be about how long you can be down and would push you toward a hot site. MTTR and MTBF are measured, not chosen.',
    },
    {
      id: 'm-5-2-b', domain: '5.0', topic: 'risk-management', objective: '5.2',
      question: 'A control that would eliminate a risk costs $80,000 a year. The risk has an ALE of $12,000. What should the recommendation be?',
      choices: [ 'Do not buy it, the control costs more than the risk', 'Buy it and reduce coverage elsewhere', 'Transfer the risk to the vendor','Buy the control, risk elimination is always worth it'],
      answer: 0,
      explanation: 'Spending more per year than the ALE costs more than the risk itself. That comparison is the entire point of quantitative analysis. Accepting or mitigating more cheaply is the sensible path.',
    },
    {
      id: 'm-5-3-a', domain: '5.0', topic: 'third-party-risk', objective: '5.3',
      question: 'A vendor contract needs to guarantee 99.9 percent uptime with financial penalties if the vendor misses it. Which document carries that?',
      choices: ['MOU, Memorandum of Understanding', 'SLA, Service Level Agreement', 'NDA, Non-Disclosure Agreement', 'BPA, Business Partners Agreement'],
      answer: 1,
      explanation: 'Measurable performance targets with consequences live in the SLA. An MOU states intent and is usually not binding, an NDA covers confidentiality, and a BPA sets out how partners share profit and responsibility.',
    },
    {
      id: 'm-5-4-a', domain: '5.0', topic: 'compliance-privacy', objective: '5.4',
      question: 'A customer asks a company to delete all personal data it holds about them. Which privacy concept is being exercised?',
      choices: [ 'Legal hold','Data minimization', 'Right to be forgotten', 'Data sovereignty'],
      answer: 2,
      explanation: 'Right to be forgotten, also called right to erasure. Note it is not absolute: an active legal hold or a statutory retention requirement can override it, which is a favourite exam wrinkle.',
    },
    {
      id: 'm-5-5-a', domain: '5.0', topic: 'audits-pentest', objective: '5.5',
      question: 'A board wants independent confirmation that the security program meets a published framework, in a form they can show customers. What should they commission?',
      choices: [ 'A penetration test','An internal self-assessment', 'A vulnerability scan', 'An independent third-party audit with attestation'],
      answer: 3,
      explanation: 'Attestation from an independent third party is what carries weight with outsiders. A self-assessment is not independent, and scans and pen tests answer a technical question rather than a compliance one.',
    },
    {
      id: 'm-5-6-a', domain: '5.0', topic: 'security-awareness', objective: '5.6',
      question: 'After a phishing simulation, click rates drop but so does the number of suspicious emails staff report. What is the likely cause?',
      choices: [
        'People are afraid of being punished, so they stay quiet instead of reporting',
        'The email gateway is now blocking everything',
        'The simulation was too easy',
        'Staff have become genuinely better at spotting phishing'],
      answer: 0,
      explanation: 'A falling report rate alongside falling clicks is a warning sign, not a win. If the program feels punitive people stop raising their hand, and the one real phish that lands goes unreported. Reporting rate is the healthier metric.',
    },
  ] as Draft[]
).map(asDifficulty('medium'));

export const ALL_QUIZ: QuizQuestion[] = [...EASY_QUIZ, ...MEDIUM_QUIZ];
