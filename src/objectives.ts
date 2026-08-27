import type { DomainId, TopicId } from './study';

// The official SY0-701 objective list, transcribed from CompTIA's own
// "Exam Objectives Version 5.0" PDF. This is the coverage map: a test fails the
// build if any objective here has no topic and no question behind it.
//
// That guarantee is the whole point. It is very easy to write a study tool that
// covers the interesting 80 percent and quietly skips the rest, and the exam
// does not care which parts were interesting.
//
// Source: CompTIA Security+ SY0-701 Certification Exam Objectives, Version 5.0,
// Copyright 2023 CompTIA, Inc. Titles are CompTIA's. Everything else in this
// repo is written from scratch.

export interface Objective {
  id: string; // "4.1"
  domain: DomainId;
  title: string;
  /** The sub-bullets worth calling out, in CompTIA's own words. */
  covers: string[];
  topics: TopicId[];
}

export const OBJECTIVES: Objective[] = [
  // ---------- 1.0 General Security Concepts (12%) ----------
  {
    id: '1.1',
    domain: '1.0',
    title: 'Compare and contrast various types of security controls.',
    covers: ['Technical, managerial, operational, physical', 'Preventive, deterrent, detective, corrective, compensating, directive'],
    topics: ['control-types'],
  },
  {
    id: '1.2',
    domain: '1.0',
    title: 'Summarize fundamental security concepts.',
    covers: ['CIA', 'Non-repudiation', 'AAA', 'Gap analysis', 'Zero Trust', 'Physical security', 'Deception and disruption technology'],
    topics: ['cia-triad', 'aaa', 'zero-trust'],
  },
  {
    id: '1.3',
    domain: '1.0',
    title: 'Explain the importance of change management processes and the impact to security.',
    covers: ['Approval process', 'Ownership', 'Stakeholders', 'Impact analysis', 'Test results', 'Backout plan', 'Maintenance window', 'Standard operating procedure', 'Version control'],
    topics: ['change-management'],
  },
  {
    id: '1.4',
    domain: '1.0',
    title: 'Explain the importance of using appropriate cryptographic solutions.',
    covers: ['PKI', 'Encryption levels', 'Key exchange', 'Symmetric vs asymmetric', 'Key length', 'Tools (TPM, HSM, KMS, secure enclave)', 'Obfuscation', 'Hashing', 'Salting', 'Digital signatures', 'Key stretching', 'Blockchain', 'Certificates', 'CRL', 'OCSP', 'Self-signed', 'Wildcard'],
    topics: ['pki', 'symmetric-asymmetric', 'hashing', 'digital-signatures', 'obfuscation'],
  },

  // ---------- 2.0 Threats, Vulnerabilities, and Mitigations (22%) ----------
  {
    id: '2.1',
    domain: '2.0',
    title: 'Compare and contrast common threat actors and motivations.',
    covers: ['Nation-state, unskilled attacker, hacktivist, insider threat, organized crime, shadow IT', 'Attributes: internal/external, resources, sophistication', 'Motivations: data exfiltration, espionage, service disruption, blackmail, financial gain, philosophical, revenge, disruption, war'],
    topics: ['threat-actors'],
  },
  {
    id: '2.2',
    domain: '2.0',
    title: 'Explain common threat vectors and attack surfaces.',
    covers: ['Message-based (email, SMS, IM)', 'Image-based', 'File-based', 'Voice call', 'Removable device', 'Vulnerable software', 'Unsupported systems', 'Unsecure networks', 'Open service ports', 'Default credentials', 'Supply chain', 'Human vectors and social engineering'],
    topics: ['social-engineering', 'threat-actors'],
  },
  {
    id: '2.3',
    domain: '2.0',
    title: 'Explain various types of vulnerabilities.',
    covers: ['Application (memory injection, buffer overflow, race conditions, TOCTOU)', 'Operating system', 'Web (SQLi, XSS)', 'Hardware (firmware, EOL, legacy)', 'Virtualization (VM escape, resource reuse)', 'Cloud-specific', 'Supply chain', 'Cryptographic', 'Misconfiguration', 'Mobile device (sideloading, jailbreaking)', 'Zero-day'],
    topics: ['vulnerability-types', 'web-attacks'],
  },
  {
    id: '2.4',
    domain: '2.0',
    title: 'Given a scenario, analyze indicators of malicious activity.',
    covers: ['Malware attacks', 'Physical attacks', 'Network attacks (DDoS, DNS, on-path, credential replay, malicious code)', 'Application attacks', 'Cryptographic attacks', 'Password attacks', 'Indicators'],
    topics: ['malware', 'password-attacks', 'wireless-attacks', 'network-attacks', 'web-attacks'],
  },
  {
    id: '2.5',
    domain: '2.0',
    title: 'Explain the purpose of mitigation techniques used to secure the enterprise.',
    covers: ['Segmentation', 'Access control (ACL, permissions)', 'Application allow list', 'Isolation', 'Patching', 'Encryption', 'Monitoring', 'Least privilege', 'Configuration enforcement', 'Decommissioning', 'Hardening techniques'],
    topics: ['mitigations', 'hardening'],
  },

  // ---------- 3.0 Security Architecture (18%) ----------
  {
    id: '3.1',
    domain: '3.0',
    title: 'Compare and contrast security implications of different architecture models.',
    covers: ['Cloud (responsibility matrix, hybrid, third-party vendors)', 'IaC', 'Serverless', 'Microservices', 'Network infrastructure (physical isolation, air-gapped, logical segmentation, SDN)', 'On-premises', 'Centralized vs decentralized', 'Containerization', 'Virtualization', 'IoT', 'ICS/SCADA', 'RTOS', 'Embedded systems', 'High availability'],
    topics: ['cloud-models'],
  },
  {
    id: '3.2',
    domain: '3.0',
    title: 'Given a scenario, apply security principles to secure enterprise infrastructure.',
    covers: ['Device placement', 'Security zones', 'Attack surface', 'Connectivity', 'Failure modes (fail-open, fail-closed)', 'Device attribute (active vs passive, inline vs tap/monitor)', 'Network appliances (jump server, proxy, IPS/IDS, load balancer, sensors)', 'Port security (802.1X, EAP)', 'Firewall types (WAF, UTM, NGFW, layer 4/7)', 'Secure communication (VPN, remote access, tunneling, TLS, IPSec, SD-WAN, SASE)'],
    topics: ['security-zones', 'firewalls', 'ids-ips', 'vpn-tunneling'],
  },
  {
    id: '3.3',
    domain: '3.0',
    title: 'Compare and contrast concepts and strategies to protect data.',
    covers: ['Data types (regulated, trade secret, intellectual property, legal, financial, human/non-human readable)', 'Data classifications (sensitive, confidential, public, restricted, private, critical)', 'General data considerations (states, sovereignty, geolocation)', 'Methods to secure data (geographic restrictions, encryption, hashing, masking, tokenization, obfuscation, segmentation, permission restrictions)'],
    topics: ['data-states', 'data-protection'],
  },
  {
    id: '3.4',
    domain: '3.0',
    title: 'Explain the importance of resilience and recovery in security architecture.',
    covers: ['High availability (load balancing, clustering)', 'Site considerations (hot, cold, warm, geographic dispersion)', 'Platform diversity', 'Multi-cloud systems', 'Continuity of operations', 'Capacity planning', 'Testing (tabletop, failover, simulation, parallel processing)', 'Backups (onsite/offsite, frequency, encryption, snapshots, recovery, replication, journaling)', 'Power (generators, UPS)'],
    topics: ['resilience', 'backups'],
  },

  // ---------- 4.0 Security Operations (28%) ----------
  {
    id: '4.1',
    domain: '4.0',
    title: 'Given a scenario, apply common security techniques to computing resources.',
    covers: ['Secure baselines (establish, deploy, maintain)', 'Hardening targets (mobile, workstations, switches, routers, cloud, servers, ICS/SCADA, embedded, RTOS, IoT)', 'Wireless devices (site surveys, heat maps)', 'Mobile solutions (MDM, BYOD, COPE, CYOD, cellular, Wi-Fi, Bluetooth)', 'Wireless security settings (WPA3, AAA/RADIUS, cryptographic protocols, authentication protocols)', 'Application security (input validation, secure cookies, static code analysis, code signing)', 'Sandboxing', 'Monitoring'],
    topics: ['hardening', 'wireless-security', 'mobile-security', 'application-security'],
  },
  {
    id: '4.2',
    domain: '4.0',
    title: 'Explain the security implications of proper hardware, software, and data asset management.',
    covers: ['Acquisition/procurement process', 'Assignment/accounting (ownership, classification)', 'Monitoring/asset tracking (inventory, enumeration)', 'Disposal/decommissioning (sanitization, destruction, certification, data retention)'],
    topics: ['asset-management'],
  },
  {
    id: '4.3',
    domain: '4.0',
    title: 'Explain various activities associated with vulnerability management.',
    covers: ['Identification methods (vulnerability scan, application security, threat feed, OSINT, dark web, penetration testing, bug bounty, system/process audit)', 'Analysis (confirmation, false positive, false negative, prioritize, CVSS, CVE, vulnerability classification, exposure factor, environmental variables, industry/organizational impact, risk tolerance)', 'Vulnerability response and remediation (patching, insurance, segmentation, compensating controls, exceptions and exemptions)', 'Validation of remediation (rescanning, audit, verification)', 'Reporting'],
    topics: ['vulnerability-management'],
  },
  {
    id: '4.4',
    domain: '4.0',
    title: 'Explain security alerting and monitoring concepts and tools.',
    covers: ['Monitoring computing resources (systems, applications, infrastructure)', 'Activities (log aggregation, alerting, scanning, reporting, archiving, alert response and remediation, quarantine, alert tuning)', 'Tools (SCAP, benchmarks, agents/agentless, SIEM, antivirus, DLP, SNMP traps, NetFlow, vulnerability scanners)'],
    topics: ['siem-soar'],
  },
  {
    id: '4.5',
    domain: '4.0',
    title: 'Given a scenario, modify enterprise capabilities to enhance security.',
    covers: ['Firewall (rules, access lists, ports/protocols, screened subnets)', 'IDS/IPS (trends, signatures)', 'Web filter (agent-based, centralized proxy, URL scanning, content categorization, block rules, reputation)', 'Operating system security (Group Policy, SELinux)', 'Implementation of secure protocols (protocol selection, port selection, transport method)', 'DNS filtering', 'Email security (DMARC, DKIM, SPF, gateway)', 'File integrity monitoring', 'DLP', 'Network access control (NAC)', 'EDR/XDR', 'User behavior analytics'],
    topics: ['firewalls', 'ids-ips', 'secure-protocols', 'email-security', 'endpoint-security', 'data-protection'],
  },
  {
    id: '4.6',
    domain: '4.0',
    title: 'Given a scenario, implement and maintain identity and access management.',
    covers: ['Provisioning and de-provisioning user accounts', 'Permission assignments and implications', 'Identity proofing', 'Federation', 'SSO (LDAP, OAuth, SAML)', 'Interoperability', 'Attestation', 'Access controls (mandatory, discretionary, role-based, rule-based, attribute-based, time-of-day, least privilege)', 'Multifactor authentication (implementations and factors)', 'Password concepts (best practices, length, complexity, reuse, expiration, age, password managers, passwordless)', 'Privileged access management (just-in-time, password vaulting, ephemeral credentials)'],
    topics: ['access-control-models', 'authentication', 'federation-sso'],
  },
  {
    id: '4.7',
    domain: '4.0',
    title: 'Explain the importance of automation and orchestration related to secure operations.',
    covers: ['Use cases (user provisioning, resource provisioning, guard rails, security groups, ticket creation, escalation, enabling/disabling services, continuous integration and testing, integrations and APIs)', 'Benefits (efficiency, enforcing baselines, standard configurations, scaling, employee retention, reaction time, workforce multiplier)', 'Other considerations (complexity, cost, single point of failure, technical debt, ongoing supportability)'],
    topics: ['automation'],
  },
  {
    id: '4.8',
    domain: '4.0',
    title: 'Explain appropriate incident response activities.',
    covers: ['Process (preparation, detection, analysis, containment, eradication, recovery, lessons learned)', 'Training', 'Testing (tabletop exercise, simulation)', 'Root cause analysis', 'Threat hunting', 'Digital forensics (legal hold, chain of custody, acquisition, reporting, preservation, e-discovery)'],
    topics: ['incident-response', 'forensics'],
  },
  {
    id: '4.9',
    domain: '4.0',
    title: 'Given a scenario, use data sources to support an investigation.',
    covers: ['Log data (firewall logs, application logs, endpoint logs, OS-specific security logs, IPS/IDS logs, network logs, metadata)', 'Data sources (vulnerability scans, automated reports, dashboards, packet captures)'],
    topics: ['forensics', 'siem-soar'],
  },

  // ---------- 5.0 Security Program Management and Oversight (20%) ----------
  {
    id: '5.1',
    domain: '5.0',
    title: 'Summarize elements of effective security governance.',
    covers: ['Guidelines', 'Policies (AUP, information security, business continuity, disaster recovery, incident response, SDLC, change management)', 'Standards (password, access control, physical security, encryption)', 'Procedures (change management, onboarding/offboarding, playbooks)', 'External considerations (regulatory, legal, industry, local/regional/national/global)', 'Monitoring and revision', 'Types of governance structures (boards, committees, government entities, centralized/decentralized)', 'Roles and responsibilities (owners, controllers, processors, custodians/stewards)'],
    topics: ['governance'],
  },
  {
    id: '5.2',
    domain: '5.0',
    title: 'Explain elements of the risk management process.',
    covers: ['Risk identification', 'Risk assessment (ad hoc, recurring, one-time, continuous)', 'Risk analysis (qualitative, quantitative, SLE, ALE, ARO, probability, likelihood, exposure factor, impact)', 'Risk register (key risk indicators, risk owners, risk threshold)', 'Risk tolerance', 'Risk appetite (expansionary, conservative, neutral)', 'Risk management strategies (transfer, accept, avoid, mitigate)', 'Risk reporting', 'Business impact analysis (RTO, RPO, MTTR, MTBF)'],
    topics: ['risk-management'],
  },
  {
    id: '5.3',
    domain: '5.0',
    title: 'Explain the processes associated with third-party risk assessment and management.',
    covers: ['Vendor assessment (penetration testing, right-to-audit clause, evidence of internal audits, independent assessments, supply chain analysis)', 'Vendor selection (due diligence, conflict of interest)', 'Agreement types (SLA, MOA, MOU, MSA, WO/SOW, NDA, BPA)', 'Vendor monitoring', 'Questionnaires', 'Rules of engagement'],
    topics: ['third-party-risk'],
  },
  {
    id: '5.4',
    domain: '5.0',
    title: 'Summarize elements of effective security compliance.',
    covers: ['Compliance reporting (internal, external)', 'Consequences of non-compliance (fines, sanctions, reputational damage, loss of license, contractual impacts)', 'Compliance monitoring (due diligence/care, attestation and acknowledgement, internal and external, automation)', 'Privacy (legal implications, data subject, controller vs processor, ownership, data inventory and retention, right to be forgotten)'],
    topics: ['compliance-privacy'],
  },
  {
    id: '5.5',
    domain: '5.0',
    title: 'Explain types and purposes of audits and assessments.',
    covers: ['Attestation', 'Internal (compliance, audit committee, self-assessments)', 'External (regulatory, examinations, assessment, independent third-party audit)', 'Penetration testing (physical, offensive, defensive, integrated, known/partially known/unknown environment)', 'Reconnaissance (passive, active)'],
    topics: ['audits-pentest'],
  },
  {
    id: '5.6',
    domain: '5.0',
    title: 'Given a scenario, implement security awareness practices.',
    covers: ['Phishing (campaigns, recognizing a phishing attempt, responding to reported suspicious messages)', 'Anomalous behavior recognition (risky, unexpected, unintentional)', 'User guidance and training (policy/handbooks, situational awareness, insider threat, password management, removable media and cables, social engineering, operational security, hybrid/remote work)', 'Reporting and monitoring (initial, recurring)', 'Development', 'Execution'],
    topics: ['security-awareness'],
  },
];

export const objectiveById = (id: string): Objective | undefined =>
  OBJECTIVES.find((o) => o.id === id);

export const objectivesForDomain = (domain: DomainId): Objective[] =>
  OBJECTIVES.filter((o) => o.domain === domain);

/** Every topic that appears anywhere in the official objective map. */
export const MAPPED_TOPICS = new Set<TopicId>(OBJECTIVES.flatMap((o) => o.topics));
