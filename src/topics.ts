import type { DomainId, TopicId } from './study';

// Topic cards. These replace the animated Learn demos from the Net+ lab, which
// made sense for packets moving through a network and make no sense for policy,
// risk, and access control.
//
// A topic card is what pops up when you miss a question: the one-line
// definition, the thing people get wrong, and a link into Professor Messer's
// lecture for that exact objective.

export interface Topic {
  id: TopicId;
  name: string;
  domain: DomainId;
  objective: string;
  oneLine: string;
  trap: string; // the mistake the exam is actually fishing for
}

export const TOPICS: Topic[] = [
  // ---- 1.0 General Security Concepts ----
  { id: 'control-types', name: 'Security controls', domain: '1.0', objective: '1.1', oneLine: 'Four categories (technical, managerial, operational, physical) crossed with six functions (preventive, deterrent, detective, corrective, compensating, directive).', trap: 'A guard is operational, the gate is physical, the badge reader is technical. What the control is MADE of picks the category; what it DOES picks the function.' },
  { id: 'cia-triad', name: 'CIA triad and non-repudiation', domain: '1.0', objective: '1.2', oneLine: 'Confidentiality stops disclosure, integrity stops tampering, availability stops downtime.', trap: 'Ransomware is availability first. It only becomes a confidentiality incident if the data was also copied out.' },
  { id: 'aaa', name: 'AAA and identity', domain: '1.0', objective: '1.2', oneLine: 'Authentication proves who you are, authorization decides what you may do, accounting records what you did.', trap: 'Identification is only the claim. Authentication is the proof. The exam separates them.' },
  { id: 'zero-trust', name: 'Zero Trust', domain: '1.0', objective: '1.2', oneLine: 'Never trust, always verify, assume breach. Every request is authenticated and authorized regardless of where it came from.', trap: 'Know the control plane split: Policy Engine decides, Policy Administrator issues, Policy Enforcement Point enforces.' },
  { id: 'change-management', name: 'Change management', domain: '1.0', objective: '1.3', oneLine: 'Approval, ownership, impact analysis, test results, backout plan, maintenance window, documentation.', trap: 'The backout plan is the answer whenever the question asks what lets you undo a failed change.' },
  { id: 'pki', name: 'Public Key Infrastructure', domain: '1.0', objective: '1.4', oneLine: 'CAs issue certificates that bind a public key to an identity, and clients check revocation before trusting one.', trap: 'CRL is a bulk downloaded list. OCSP is a live single lookup. Stapling puts the OCSP answer in the handshake.' },
  { id: 'symmetric-asymmetric', name: 'Symmetric vs asymmetric', domain: '1.0', objective: '1.4', oneLine: 'Symmetric uses one shared key and is fast. Asymmetric uses a key pair and is slow but solves key distribution.', trap: 'Bulk data is always symmetric. Asymmetric only does the handshake. Picking asymmetric because it sounds stronger is the classic miss.' },
  { id: 'hashing', name: 'Hashing', domain: '1.0', objective: '1.4', oneLine: 'A one-way fingerprint that proves data did not change.', trap: 'Hashing gives integrity only. Salting defeats rainbow tables; key stretching slows brute force. Different problems.' },
  { id: 'digital-signatures', name: 'Digital signatures', domain: '1.0', objective: '1.4', oneLine: 'Hash the message, encrypt the hash with your private key. Gives integrity, authentication, and non-repudiation.', trap: 'You sign with the PRIVATE key and verify with the public one. Encryption for confidentiality runs the other way.' },
  { id: 'obfuscation', name: 'Obfuscation techniques', domain: '1.0', objective: '1.4', oneLine: 'Steganography hides data inside other data, tokenization substitutes it, masking hides part of it.', trap: 'Only tokenization keeps a recoverable mapping, and it lives in a separate vault.' },

  // ---- 2.0 Threats, Vulnerabilities, and Mitigations ----
  { id: 'threat-actors', name: 'Threat actors', domain: '2.0', objective: '2.1', oneLine: 'Nation state, organized crime, hacktivist, insider, shadow IT, unskilled attacker, each with different resources and motives.', trap: 'Match on motivation and resources, not on how bad the damage was. Organized crime wants money; nation states want espionage.' },
  { id: 'social-engineering', name: 'Social engineering', domain: '2.0', objective: '2.2', oneLine: 'Phishing by email, vishing by voice, smishing by SMS, whaling at an executive, plus pretexting, impersonation and watering holes.', trap: 'The channel names most of them. Whaling is named for the target instead, and a watering hole never contacts the victim at all.' },
  { id: 'malware', name: 'Malware types', domain: '2.0', objective: '2.4', oneLine: 'Virus needs a host, worm spreads itself, trojan is installed willingly, rootkit hides, ransomware encrypts, logic bomb waits for a trigger.', trap: 'Self-propagation is the worm tell. If a user had to run something, it is a virus or a trojan.' },
  { id: 'password-attacks', name: 'Password attacks', domain: '2.0', objective: '2.4', oneLine: 'Brute force, dictionary, spraying, and credential stuffing all target credentials in different shapes.', trap: 'Spraying is one password across many accounts. Stuffing is real leaked pairs replayed elsewhere. The log pattern tells you which.' },
  { id: 'web-attacks', name: 'Web and application attacks', domain: '2.0', objective: '2.3', oneLine: 'SQL injection, XSS, CSRF, buffer overflow, race conditions, directory traversal, privilege escalation.', trap: 'Each has one specific fix. Parameterized queries for SQLi, output encoding for XSS, anti-forgery tokens for CSRF. The wrong fix is the distractor.' },
  { id: 'wireless-attacks', name: 'Wireless attacks', domain: '2.0', objective: '2.4', oneLine: 'Rogue AP, evil twin, deauthentication, jamming, war driving, bluejacking, bluesnarfing.', trap: 'Rogue is unauthorized. Evil twin impersonates your SSID. Bluejacking sends, bluesnarfing steals.' },
  { id: 'network-attacks', name: 'Network attacks', domain: '2.0', objective: '2.4', oneLine: 'DDoS, on-path, replay, DNS poisoning, ARP poisoning, amplification.', trap: 'DNS poisoning changes what a name resolves to. ARP poisoning works on MAC addresses inside one segment. Read which layer the scenario describes.' },
  { id: 'vulnerability-types', name: 'Vulnerability types', domain: '2.0', objective: '2.3', oneLine: 'Application, OS, hardware, virtualization, cloud, supply chain, cryptographic, misconfiguration, mobile, zero-day.', trap: 'Zero-day means no patch exists yet, not that the severity is high. Those are separate axes.' },
  { id: 'mitigations', name: 'Mitigation techniques', domain: '2.0', objective: '2.5', oneLine: 'Segmentation, access control, allow listing, isolation, patching, encryption, monitoring, hardening, least privilege.', trap: 'Application allow listing blocks everything not explicitly permitted, which is stronger and more brittle than block listing.' },

  // ---- 3.0 Security Architecture ----
  { id: 'cloud-models', name: 'Cloud and shared responsibility', domain: '3.0', objective: '3.1', oneLine: 'IaaS, PaaS, SaaS, plus serverless, microservices, IaC, and the responsibility split that comes with each.', trap: 'OS patching is the fastest way to tell the models apart. Your data and your access are always yours, in every model.' },
  { id: 'security-zones', name: 'Zones and device placement', domain: '3.0', objective: '3.2', oneLine: 'Screened subnet for public services, internal zone for private ones, and inline versus tap placement for inspection devices.', trap: 'Screened subnet is the current name for what everyone still calls a DMZ. Both appear in questions.' },
  { id: 'firewalls', name: 'Firewall types', domain: '3.0', objective: '3.2', oneLine: 'Packet filter, stateful, next-generation, web application firewall, unified threat management.', trap: 'A WAF understands HTTP and stops SQLi and XSS. A network firewall looking at ports and IPs cannot.' },
  { id: 'ids-ips', name: 'IDS and IPS', domain: '3.0', objective: '3.2', oneLine: 'Detection watches a copy and alerts. Prevention sits inline and can drop.', trap: 'Out of band always means detection only. Inline is the only placement that can block, and the only one a false positive can take production down from.' },
  { id: 'vpn-tunneling', name: 'VPN and secure communication', domain: '3.0', objective: '3.2', oneLine: 'IPsec tunnel and transport modes, TLS VPNs, split versus full tunnel, site to site versus remote access.', trap: 'Split tunnel sends only corporate traffic through the VPN, which is faster and less inspected. Full tunnel sends everything.' },
  { id: 'data-states', name: 'States of data', domain: '3.0', objective: '3.3', oneLine: 'At rest, in transit, in use. Each needs a different protection.', trap: 'In use is the hard one, because the data must be decrypted in memory to be worked on.' },
  { id: 'data-protection', name: 'Data protection', domain: '3.0', objective: '3.3', oneLine: 'Classification, DLP, encryption, hashing, tokenization, masking, obfuscation, and sovereignty.', trap: 'DLP stops data going OUT. NAC stops devices getting IN. That pair gets confused constantly.' },
  { id: 'resilience', name: 'Resilience and recovery', domain: '3.0', objective: '3.4', oneLine: 'High availability, hot, warm and cold sites, capacity planning, and the four test types.', trap: 'Tabletop is a discussion with no production risk. Full interruption is the most realistic and the most disruptive.' },
  { id: 'backups', name: 'Backups', domain: '3.0', objective: '3.4', oneLine: 'Full, incremental, differential, snapshots, replication, journaling, and the 3-2-1 rule.', trap: 'RAID is not a backup. It replicates a deletion or an encryption to every disk instantly.' },

  // ---- 4.0 Security Operations ----
  { id: 'hardening', name: 'Hardening and baselines', domain: '4.0', objective: '4.1', oneLine: 'Establish a secure baseline, deploy it, maintain it against drift, across every device type.', trap: 'Configuration drift is why the maintain step exists. Deploying once is not hardening.' },
  { id: 'vulnerability-management', name: 'Vulnerability management', domain: '4.0', objective: '4.3', oneLine: 'Identify by scanning, pen testing and bug bounty, analyze with CVE and CVSS, then patch, segment, insure, or accept.', trap: 'A false positive wastes time. A false negative is the dangerous one. Credentialed scans cut false positives.' },
  { id: 'siem-soar', name: 'Monitoring, SIEM and SOAR', domain: '4.0', objective: '4.4', oneLine: 'SIEM aggregates and correlates logs and alerts. SOAR runs playbooks that act on those alerts.', trap: 'If the scenario describes an automatic multi-step response with no analyst, it is SOAR.' },
  { id: 'email-security', name: 'Email security', domain: '4.0', objective: '4.5', oneLine: 'SPF lists permitted senders, DKIM signs the message, DMARC sets the failure policy and reporting.', trap: 'All three are DNS records. DMARC is the only one that decides what a receiver should DO about a failure.' },
  { id: 'endpoint-security', name: 'Endpoint security', domain: '4.0', objective: '4.5', oneLine: 'EDR and XDR, host firewalls, HIDS and HIPS, file integrity monitoring, and application allow listing.', trap: 'Antivirus matches signatures. EDR watches behaviour and lets you investigate and roll back.' },
  { id: 'access-control-models', name: 'Access control models', domain: '4.0', objective: '4.6', oneLine: 'RBAC by role, ABAC by attributes, DAC by owner discretion, MAC by label and clearance, rule-based by system rules.', trap: 'MAC is the one nobody can override, not even an admin. DAC is the one where the file owner decides.' },
  { id: 'authentication', name: 'Authentication and MFA', domain: '4.0', objective: '4.6', oneLine: 'Something you know, have, are, plus somewhere you are and something you do.', trap: 'A password plus a security question is two of the same factor, so it is not multifactor.' },
  { id: 'federation-sso', name: 'Federation and SSO', domain: '4.0', objective: '4.6', oneLine: 'SAML and OIDC for federated web sign-on, OAuth for delegated authorization, LDAP and Kerberos on the directory side.', trap: 'OAuth is authorization, not authentication. OpenID Connect is the layer on top of it that does authentication.' },
  { id: 'incident-response', name: 'Incident response', domain: '4.0', objective: '4.8', oneLine: 'Preparation, detection, analysis, containment, eradication, recovery, lessons learned.', trap: 'Containment always precedes eradication. Reimaging first destroys the evidence and does not stop the spread.' },
  { id: 'forensics', name: 'Digital forensics', domain: '4.0', objective: '4.9', oneLine: 'Legal hold, chain of custody, acquisition in order of volatility, preservation, e-discovery, reporting.', trap: 'Capture RAM before powering anything off. A gap in the chain of custody can void the evidence.' },
  { id: 'secure-protocols', name: 'Secure protocols', domain: '4.0', objective: '4.5', oneLine: 'The insecure protocol, its secure replacement, and the port that changes.', trap: 'SNMPv3 and DNSSEC keep the same port as their insecure versions. Most of the others change.' },

  // ---- 5.0 Security Program Management ----
  { id: 'governance', name: 'Governance', domain: '5.0', objective: '5.1', oneLine: 'Policies say what is required, standards give the spec, procedures give the steps, guidelines only suggest.', trap: 'If it has a number you could audit, it is a standard. If it says "consider", it is a guideline.' },
  { id: 'risk-management', name: 'Risk management', domain: '5.0', objective: '5.2', oneLine: 'Identify, assess, analyze (SLE, ARO, ALE), register, then mitigate, transfer, avoid, or accept.', trap: 'Once every four years is an ARO of 0.25, not 4. That inversion costs people the question.' },
  { id: 'third-party-risk', name: 'Third-party risk', domain: '5.0', objective: '5.3', oneLine: 'Vendor assessment and monitoring, plus the agreement types: SLA, MOU, MOA, MSA, BPA, NDA, SOW.', trap: 'SLA is the only one with measurable performance targets attached to consequences.' },
  { id: 'compliance-privacy', name: 'Compliance and privacy', domain: '5.0', objective: '5.4', oneLine: 'Reporting, monitoring, attestation, and the privacy roles: subject, controller, processor, owner, custodian.', trap: 'The controller decides why and how. The processor only follows instructions, and is usually the vendor.' },
  { id: 'audits-pentest', name: 'Audits and penetration testing', domain: '5.0', objective: '5.5', oneLine: 'Internal and external audits, attestation, and known, partially known and unknown environment testing.', trap: 'A vulnerability scan finds and reports. A pen test exploits to prove real impact. Scope and rules of engagement come first.' },
  { id: 'security-awareness', name: 'Security awareness', domain: '5.0', objective: '5.6', oneLine: 'Phishing campaigns, anomalous behaviour recognition, user guidance, reporting, and measuring the program.', trap: 'Training is an operational control. Writing the training policy is managerial. The exam splits those.' },
];

export const topicById = (id: TopicId): Topic | undefined => TOPICS.find((t) => t.id === id);
export const topicsForDomain = (domain: DomainId): Topic[] =>
  TOPICS.filter((t) => t.domain === domain);
