import type { DomainId, TopicId } from './study';

export interface Flashcard {
  id: string;
  domain: DomainId;
  topic: TopicId;
  front: string;
  back: string;
}

// High-yield Security+ facts. Fronts are quick prompts, backs are plain English
// with a memory hook where one helps. Anything that is really a confusable PAIR
// belongs in confusionData.ts instead, where the drill can do it justice.
export const FLASHCARDS: Flashcard[] = [
  // ---- 1.0 General Security Concepts ----
  { id: 'fc-cia', domain: '1.0', topic: 'cia-triad', front: 'CIA triad: what does each letter protect against?', back: 'Confidentiality stops disclosure. Integrity stops unauthorized change. Availability stops downtime. Ransomware hits availability first, and confidentiality too if the data was also stolen.' },
  { id: 'fc-nonrep', domain: '1.0', topic: 'cia-triad', front: 'What gives you non-repudiation?', back: 'A digital signature. Signing with a private key only you hold means you cannot credibly deny sending it. A plain hash proves integrity but not who produced it.' },
  { id: 'fc-aaa', domain: '1.0', topic: 'aaa', front: 'AAA: name the three As.', back: 'Authentication proves who you are. Authorization decides what you can do. Accounting logs what you did. Identification comes first and is just the claim.' },
  { id: 'fc-controls-cat', domain: '1.0', topic: 'control-types', front: 'The four control CATEGORIES?', back: 'Technical (a system enforces it), Managerial (paperwork and decisions), Operational (people doing the work), Physical (you can touch it). A guard is operational; the gate is physical.' },
  { id: 'fc-controls-fn', domain: '1.0', topic: 'control-types', front: 'The six control FUNCTIONS?', back: 'Preventive, Deterrent, Detective, Corrective, Compensating, Directive. Compensating is the tell whenever the scenario says the proper fix cannot be applied yet.' },
  { id: 'fc-zero-trust', domain: '1.0', topic: 'zero-trust', front: 'Zero Trust: the control plane pieces?', back: 'Policy Engine decides, Policy Administrator issues the token, Policy Enforcement Point does what it is told. The mantra is never trust, always verify, and assume breach.' },
  { id: 'fc-pki-chain', domain: '1.0', topic: 'pki', front: 'Root CA vs Intermediate CA vs RA?', back: 'Root CA is the trust anchor and stays offline. Intermediate CA signs day to day so the root is not exposed. RA only verifies identity before a certificate is issued, it never signs.' },
  { id: 'fc-pfs', domain: '1.0', topic: 'symmetric-asymmetric', front: 'What does Perfect Forward Secrecy protect against?', back: 'Someone recording your encrypted traffic today and decrypting it later after stealing the server key. PFS uses an ephemeral session key per session, so the long-term key cannot unlock past sessions.' },
  { id: 'fc-key-escrow', domain: '1.0', topic: 'pki', front: 'What is key escrow, and what is the tradeoff?', back: 'A third party holds a copy of the key so the organization can recover data. Useful when an employee leaves. The tradeoff is that the escrow becomes a very attractive single target.' },
  { id: 'fc-salt', domain: '1.0', topic: 'hashing', front: 'Why salt a password hash?', back: 'A salt is random data added before hashing, so identical passwords produce different hashes. It kills rainbow tables. It does not slow down a targeted brute force, which is what key stretching is for.' },

  // ---- 2.0 Threats, Vulnerabilities, and Mitigations ----
  { id: 'fc-actors', domain: '2.0', topic: 'threat-actors', front: 'Which threat actor has the most resources and patience?', back: 'Nation state. Highest funding, highest sophistication, and willing to sit in a network for months. Motivations are espionage and disruption, not money. Script kiddie is the opposite on every axis.' },
  { id: 'fc-insider', domain: '2.0', topic: 'threat-actors', front: 'Why is an insider so dangerous?', back: 'They already have legitimate access and know where the valuable data is, so they skip most of the attack chain. Detection leans on behaviour analytics and separation of duties rather than perimeter controls.' },
  { id: 'fc-phish-family', domain: '2.0', topic: 'social-engineering', front: 'Phishing, vishing, smishing, whaling: what separates them?', back: 'Channel picks the word: email, voice, SMS. Whaling is the exception, named for the target being an executive. Spear phishing is any of these aimed at one specific person.' },
  { id: 'fc-worm', domain: '2.0', topic: 'malware', front: 'Worm vs virus vs trojan?', back: 'A worm spreads by itself over the network. A virus needs a host file and a user to run it. A trojan is something the user installs on purpose because it looks useful.' },
  { id: 'fc-logic-bomb', domain: '2.0', topic: 'malware', front: 'What is a logic bomb?', back: 'Malicious code that waits for a trigger: a date, a file change, or an account disappearing from payroll. That last one is the classic disgruntled-admin scenario.' },
  { id: 'fc-sqli', domain: '2.0', topic: 'web-attacks', front: 'What actually stops SQL injection?', back: 'Parameterized queries, also called prepared statements. Input validation helps but is not the fix. The root cause is that the database was asked to treat user data as part of the command.' },
  { id: 'fc-ioc', domain: '2.0', topic: 'forensics', front: 'Name some indicators of compromise.', back: 'Impossible travel, out-of-hours account use, a spike in outbound data, new admin accounts, missing logs, blocked content that suddenly appears. Missing logs is a big one: attackers clear their tracks.' },

  // ---- 3.0 Security Architecture ----
  { id: 'fc-shared-resp', domain: '3.0', topic: 'cloud-models', front: 'Shared responsibility: who patches the OS?', back: 'IaaS: you do. PaaS and SaaS: the provider does. The provider is always responsible for physical security of the data centre, and you are always responsible for your own data and access.' },
  { id: 'fc-data-states', domain: '3.0', topic: 'data-states', front: 'The three states of data, and how you protect each?', back: 'At rest (full disk or file encryption), in transit (TLS or a VPN), in use (hardest, because it must be decrypted in memory; needs enclaves or careful access control).' },
  { id: 'fc-sites', domain: '3.0', topic: 'resilience', front: 'Hot vs warm vs cold site?', back: 'Hot is running with live data, failover in minutes, most expensive. Cold is an empty room with power, cheapest, takes weeks. Warm sits between: hardware ready, data needs restoring.' },
  { id: 'fc-raid', domain: '3.0', topic: 'resilience', front: 'RAID gives you which part of the triad, and what does it NOT replace?', back: 'Availability. It is not a backup. RAID survives a dead disk; it happily replicates a deletion, a corruption, or a ransomware encryption across every disk instantly.' },
  { id: 'fc-321', domain: '3.0', topic: 'backups', front: 'The 3-2-1 backup rule?', back: 'Three copies, on two different media types, with one offsite. Modern advice adds one offline or immutable copy, because ransomware goes looking for the backups.' },

  // ---- 4.0 Security Operations ----
  { id: 'fc-baseline', domain: '4.0', topic: 'hardening', front: 'What is a secure baseline?', back: 'The documented known-good configuration you deploy from, then enforce and monitor for drift. Establish, deploy, maintain. Configuration drift is what makes the maintain step matter.' },
  { id: 'fc-cvss', domain: '4.0', topic: 'vulnerability-management', front: 'What does a CVSS score tell you, and what does it miss?', back: '0 to 10 severity of the vulnerability itself. It knows nothing about your environment, so a 9.8 on an isolated lab box may matter less than a 6.0 on your public payment server. That context is why you also do risk analysis.' },
  { id: 'fc-fim', domain: '4.0', topic: 'endpoint-security', front: 'What does File Integrity Monitoring do?', back: 'Hashes important files and alerts when one changes unexpectedly. It protects integrity, and it is how you catch a modified system binary or an unauthorized config change.' },
  { id: 'fc-edr', domain: '4.0', topic: 'endpoint-security', front: 'EDR vs traditional antivirus?', back: 'Antivirus matches known signatures. EDR watches behaviour, records it, and lets you investigate and roll back. XDR extends the same idea across email, cloud and network, not just endpoints.' },
  { id: 'fc-spf-dkim', domain: '4.0', topic: 'email-security', front: 'SPF vs DKIM vs DMARC?', back: 'SPF lists which servers may send for the domain. DKIM signs the message so it can be verified. DMARC sets the policy for failures and turns on reporting. All three are DNS records.' },
  { id: 'fc-order-volatility', domain: '4.0', topic: 'forensics', front: 'Order of volatility, most to least?', back: 'CPU registers and cache, RAM, temp files and swap, disk, remote logs and monitoring, then archives and printouts. Capture memory before you ever power the machine off.' },
  { id: 'fc-ir-phases', domain: '4.0', topic: 'incident-response', front: 'The incident response phases in order?', back: 'Preparation, Detection, Analysis, Containment, Eradication, Recovery, Lessons Learned. Containment always comes before eradication. Stop the bleeding, then remove the cause.' },

  // ---- 5.0 Security Program Management ----
  { id: 'fc-risk-strats', domain: '5.0', topic: 'risk-management', front: 'The four risk strategies?', back: 'Mitigate (reduce it), Transfer (insure or outsource it), Avoid (stop doing the activity), Accept (document and live with it). Acceptance is a real decision, not an absence of one.' },
  { id: 'fc-quant-qual', domain: '5.0', topic: 'risk-management', front: 'Quantitative vs qualitative risk analysis?', back: 'Quantitative puts dollar figures on it: SLE, ARO, ALE. Qualitative uses judgement scales like high, medium, low, and a heat map. Quantitative is harder to source good numbers for.' },
  { id: 'fc-bia', domain: '5.0', topic: 'risk-management', front: 'What does a Business Impact Analysis produce?', back: 'It identifies critical processes and sets RTO and RPO for each. It is the input to the disaster recovery plan, not the plan itself.' },
  { id: 'fc-agreements', domain: '5.0', topic: 'third-party-risk', front: 'SLA vs MOU vs MSA vs BPA vs NDA?', back: 'SLA sets measurable service targets. MOU states intent, usually non-binding. MSA is the master terms that individual work orders hang off. BPA governs a business partnership. NDA covers confidentiality.' },
  { id: 'fc-data-roles', domain: '5.0', topic: 'governance', front: 'Data owner vs custodian vs controller vs processor?', back: 'Owner is the accountable business leader. Custodian is the technical caretaker who runs the storage and backups. Controller decides why and how data is processed. Processor acts on the controller\'s instructions.' },
  { id: 'fc-pentest-types', domain: '5.0', topic: 'audits-pentest', front: 'Known, partially known, and unknown environment testing?', back: 'The current names for white box, gray box, and black box. Unknown environment tests are the most realistic and take the longest, because the tester does reconnaissance from scratch.' },
];
