import type { QuizQuestion } from './quizData';
import type { TopicId } from './study';

// Professor Messer's free SY0-701 course, scraped from his own course index so
// every slug and objective number is real, not guessed. 119 videos.
// Source: professormesser.com/security-plus/sy0-701/sy0-701-video/
//         sy0-701-comptia-security-plus-course/
//
// When SY0-801 lands, re-scrape that page and regenerate this table. Nothing
// else in the app hardcodes a video URL.

export interface LectureResource {
  id: string;
  title: string;
  section: string; // CompTIA objective number, e.g. "2.4"
  url: string;
}

const BASE = 'https://www.professormesser.com/security-plus/sy0-701/sy0-701-video';

// [title, objective, slug]
const CATALOG: Record<string, [string, string, string]> = {
  securityControls: ['Security Controls', '1.1', 'security-controls-sy0-701'],
  ciaTriad: ['The CIA Triad', '1.2', 'the-cia-triad-sy0-701'],
  nonRepudiation: ['Non-repudiation', '1.2', 'non-repudiation-sy0-701'],
  authenticationAuthorizationAccounting: ['Authentication, Authorization, and Accounting', '1.2', 'authentication-authorization-and-accounting-sy0-701'],
  gapAnalysis: ['Gap Analysis', '1.2', 'gap-analysis-sy0-701'],
  zeroTrust: ['Zero Trust', '1.2', 'zero-trust-sy0-701'],
  physicalSecurity: ['Physical Security', '1.2', 'physical-security-sy0-701'],
  deceptionDisruption: ['Deception and Disruption', '1.2', 'deception-and-disruption-sy0-701'],
  changeManagement: ['Change Management', '1.3', 'change-management-sy0-701'],
  technicalChangeManagement: ['Technical Change Management', '1.3', 'technical-change-management-sy0-701'],
  publicKeyInfrastructure: ['Public Key Infrastructure', '1.4', 'public-key-infrastructure-sy0-701'],
  encryptingData: ['Encrypting Data', '1.4', 'encrypting-data-sy0-701'],
  keyExchange: ['Key Exchange', '1.4', 'key-exchange-sy0-701'],
  encryptionTechnologies: ['Encryption Technologies', '1.4', 'encryption-technologies-sy0-701'],
  obfuscation: ['Obfuscation', '1.4', 'obfuscation-sy0-701'],
  hashingDigitalSignatures: ['Hashing and Digital Signatures', '1.4', 'hashing-and-digital-signatures-sy0-701'],
  blockchainTechnology: ['Blockchain Technology', '1.4', 'blockchain-technology-sy0-701'],
  certificates: ['Certificates', '1.4', 'certificates-sy0-701'],
  threatActors: ['Threat Actors', '2.1', 'threat-actors-sy0-701'],
  commonThreatVectors: ['Common Threat Vectors', '2.2', 'common-threat-vectors-sy0-701'],
  phishing: ['Phishing', '2.2', 'phishing-sy0-701'],
  impersonation: ['Impersonation', '2.2', 'impersonation-sy0-701'],
  wateringHoleAttacks: ['Watering Hole Attacks', '2.2', 'watering-hole-attacks-sy0-701'],
  otherSocialEngineeringAttacks: ['Other Social Engineering Attacks', '2.2', 'other-social-engineering-attacks-sy0-701'],
  memoryInjections: ['Memory Injections', '2.3', 'memory-injections-sy0-701'],
  bufferOverflows: ['Buffer Overflows', '2.3', 'buffer-overflows-sy0-701'],
  raceConditions: ['Race Conditions', '2.3', 'race-conditions-sy0-701'],
  maliciousUpdates: ['Malicious Updates', '2.3', 'malicious-updates-sy0-701'],
  operatingSystemVulnerabilities: ['Operating System Vulnerabilities', '2.3', 'operating-system-vulnerabilities-sy0-701'],
  sqlInjection: ['SQL Injection', '2.3', 'sql-injection-sy0-701'],
  crossSiteScripting: ['Cross-site Scripting', '2.3', 'cross-site-scripting-sy0-701'],
  hardwareVulnerabilities: ['Hardware Vulnerabilities', '2.3', 'hardware-vulnerabilities-sy0-701'],
  virtualizationVulnerabilities: ['Virtualization Vulnerabilities', '2.3', 'virtualization-vulnerabilities-sy0-701'],
  cloudSpecificVulnerabilities: ['Cloud-specific Vulnerabilities', '2.3', 'cloud-specific-vulnerabilities-sy0-701'],
  supplyChainVulnerabilities: ['Supply Chain Vulnerabilities', '2.3', 'supply-chain-vulnerabilities-sy0-701'],
  misconfigurationVulnerabilities: ['Misconfiguration Vulnerabilities', '2.3', 'misconfiguration-vulnerabilities-sy0-701'],
  mobileDeviceVulnerabilities: ['Mobile Device Vulnerabilities', '2.3', 'mobile-device-vulnerabilities-sy0-701'],
  zeroDayVulnerabilities: ['Zero-day Vulnerabilities', '2.3', 'zero-day-vulnerabilities-sy0-701'],
  overviewMalware: ['An Overview of Malware', '2.4', 'an-overview-of-malware-sy0-701'],
  virusesWorms: ['Viruses and Worms', '2.4', 'viruses-and-worms-sy0-701'],
  spywareBloatware: ['Spyware and Bloatware', '2.4', 'spyware-and-bloatware-sy0-701'],
  otherMalwareTypes: ['Other Malware Types', '2.4', 'other-malware-types-sy0-701'],
  physicalAttacks: ['Physical Attacks', '2.4', 'physical-attacks-sy0-701'],
  denialService: ['Denial of Service', '2.4', 'denial-of-service-sy0-701'],
  dnsAttacks: ['DNS Attacks', '2.4', 'dns-attacks-sy0-701'],
  wirelessAttacks: ['Wireless Attacks', '2.4', 'wireless-attacks-sy0-701'],
  onPathAttacks: ['On-path Attacks', '2.4', 'on-path-attacks-sy0-701'],
  replayAttacks: ['Replay Attacks', '2.4', 'replay-attacks-sy0-701'],
  maliciousCode: ['Malicious Code', '2.4', 'malicious-code-sy0-701'],
  applicationAttacks: ['Application Attacks', '2.4', 'application-attacks-sy0-701'],
  cryptographicAttacks: ['Cryptographic Attacks', '2.4', 'cryptographic-attacks-sy0-701'],
  passwordAttacks: ['Password Attacks', '2.4', 'password-attacks-sy0-701'],
  indicatorsCompromise: ['Indicators of Compromise', '2.4', 'indicators-of-compromise-sy0-701'],
  segmentationAccessControl: ['Segmentation and Access Control', '2.5', 'segmentation-and-access-control-sy0-701'],
  mitigationTechniques: ['Mitigation Techniques', '2.5', 'mitigation-techniques-sy0-701'],
  hardeningTechniques: ['Hardening Techniques', '2.5', 'hardening-techniques-sy0-701'],
  cloudInfrastructures: ['Cloud Infrastructures', '3.1', 'cloud-infrastructures-sy0-701'],
  networkInfrastructureConcepts: ['Network Infrastructure Concepts', '3.1', 'network-infrastructure-concepts-sy0-701'],
  otherInfrastructureConcepts: ['Other Infrastructure Concepts', '3.1', 'other-infrastructure-concepts-sy0-701'],
  infrastructureConsiderations: ['Infrastructure Considerations', '3.1', 'infrastructure-considerations-sy0-701'],
  secureInfrastructures: ['Secure Infrastructures', '3.2', 'secure-infrastructures-sy0-701'],
  intrusionPrevention: ['Intrusion Prevention', '3.2', 'intrusion-prevention-sy0-701'],
  networkAppliances: ['Network Appliances', '3.2', 'network-appliances-sy0-701'],
  portSecurity: ['Port Security', '3.2', 'port-security-sy0-701'],
  firewallTypes: ['Firewall Types', '3.2', 'firewall-types-sy0-701'],
  secureCommunication: ['Secure Communication', '3.2', 'secure-communication-sy0-701'],
  dataTypesClassifications: ['Data Types and Classifications', '3.3', 'data-types-and-classifications-sy0-701'],
  statesData: ['States of Data', '3.3', 'states-of-data-sy0-701'],
  protectingData: ['Protecting Data', '3.3', 'protecting-data-sy0-701'],
  resiliency: ['Resiliency', '3.4', 'resiliency-sy0-701'],
  capacityPlanning: ['Capacity Planning', '3.4', 'capacity-planning-sy0-701'],
  recoveryTesting: ['Recovery Testing', '3.4', 'recovery-testing-sy0-701'],
  backups: ['Backups', '3.4', 'backups-sy0-701'],
  powerResiliency: ['Power Resiliency', '3.4', 'power-resiliency-sy0-701'],
  secureBaselines: ['Secure Baselines', '4.1', 'secure-baselines-sy0-701'],
  hardeningTargets: ['Hardening Targets', '4.1', 'hardening-targets-sy0-701'],
  securingWirelessMobile: ['Securing Wireless and Mobile', '4.1', 'securing-wireless-and-mobile-sy0-701'],
  wirelessSecuritySettings: ['Wireless Security Settings', '4.1', 'wireless-security-settings-sy0-701'],
  applicationSecurity: ['Application Security', '4.1', 'application-security-sy0-701'],
  assetManagement: ['Asset Management', '4.2', 'asset-management-sy0-701'],
  vulnerabilityScanning: ['Vulnerability Scanning', '4.3', 'vulnerability-scanning-sy0-701'],
  threatIntelligence: ['Threat Intelligence', '4.3', 'threat-intelligence-sy0-701'],
  penetrationTesting: ['Penetration Testing', '4.3', 'penetration-testing-sy0-701'],
  analyzingVulnerabilities: ['Analyzing Vulnerabilities', '4.3', 'analyzing-vulnerabilities-sy0-701'],
  vulnerabilityRemediation: ['Vulnerability Remediation', '4.3', 'vulnerability-remediation-sy0-701'],
  securityMonitoring: ['Security Monitoring', '4.4', 'security-monitoring-sy0-701'],
  securityTools: ['Security Tools', '4.4', 'security-tools-sy0-701'],
  firewalls: ['Firewalls', '4.5', 'firewalls-sy0-701'],
  webFiltering: ['Web Filtering', '4.5', 'web-filtering-sy0-701'],
  operatingSystemSecurity: ['Operating System Security', '4.5', 'operating-system-security-sy0-701'],
  secureProtocols: ['Secure Protocols', '4.5', 'secure-protocols-sy0-701'],
  emailSecurity: ['Email Security', '4.5', 'email-security-sy0-701'],
  monitoringData: ['Monitoring Data', '4.5', 'monitoring-data-sy0-701'],
  endpointSecurity: ['Endpoint Security', '4.5', 'endpoint-security-sy0-701'],
  identityAccessManagement: ['Identity and Access Management', '4.6', 'identity-and-access-management-sy0-701'],
  accessControls: ['Access Controls', '4.6', 'access-controls-sy0-701'],
  multifactorAuthentication: ['Multifactor Authentication', '4.6', 'multifactor-authentication-sy0-701'],
  passwordSecurity: ['Password Security', '4.6', 'password-security-sy0-701'],
  scriptingAutomation: ['Scripting and Automation', '4.7', 'scripting-and-automation-sy0-701'],
  incidentResponse: ['Incident Response', '4.8', 'incident-response-sy0-701'],
  incidentPlanning: ['Incident Planning', '4.8', 'incident-planning-sy0-701'],
  digitalForensics: ['Digital Forensics', '4.8', 'digital-forensics-sy0-701'],
  logData: ['Log Data', '4.9', 'log-data-sy0-701'],
  securityPolicies: ['Security Policies', '5.1', 'security-policies-sy0-701'],
  securityStandards: ['Security Standards', '5.1', 'security-standards-sy0-701'],
  securityProcedures: ['Security Procedures', '5.1', 'security-procedures-sy0-701'],
  securityConsiderations: ['Security Considerations', '5.1', 'security-considerations-sy0-701'],
  dataRolesResponsibilities: ['Data Roles and Responsibilities', '5.1', 'data-roles-and-responsibilities-sy0-701'],
  riskManagement: ['Risk Management', '5.2', 'risk-management-sy0-701'],
  riskAnalysis: ['Risk Analysis', '5.2', 'risk-analysis-sy0-701'],
  riskManagementStrategies: ['Risk Management Strategies', '5.2', 'risk-management-strategies-sy0-701'],
  businessImpactAnalysis: ['Business Impact Analysis', '5.2', 'business-impact-analysis-sy0-701'],
  thirdPartyRiskAssessment: ['Third-party Risk Assessment', '5.3', 'third-party-risk-assessment-sy0-701'],
  agreementTypes: ['Agreement Types', '5.3', 'agreement-types-sy0-701'],
  compliance: ['Compliance', '5.4', 'compliance-sy0-701'],
  privacy: ['Privacy', '5.4', 'privacy-sy0-701'],
  auditsAssessments: ['Audits and Assessments', '5.5', 'audits-and-assessments-sy0-701'],
  penetrationTests: ['Penetration Tests', '5.5', 'penetration-tests-sy0-701'],
  securityAwareness: ['Security Awareness', '5.6', 'security-awareness-sy0-701'],
  userTraining: ['User Training', '5.6', 'user-training-sy0-701'],};

export const LECTURES: Record<string, LectureResource> = Object.fromEntries(
  Object.entries(CATALOG).map(([id, [title, section, slug]]) => [
    id,
    { id, title, section, url: `${BASE}/${slug}/` },
  ])
);

export const lectureById = (id: string): LectureResource | undefined => LECTURES[id];

// Which lectures back each topic. First entry is the primary one, so a "watch
// the lecture" button can pick LECTURES_FOR_TOPIC[topic][0] without thinking.
export const TOPIC_LECTURES: Record<TopicId, string[]> = {
  // 1.0 General Security Concepts
  'control-types': ['securityControls'],
  'cia-triad': ['ciaTriad', 'nonRepudiation', 'gapAnalysis'],
  aaa: ['authenticationAuthorizationAccounting', 'physicalSecurity'],
  'zero-trust': ['zeroTrust', 'deceptionDisruption'],
  'change-management': ['changeManagement', 'technicalChangeManagement'],
  pki: ['publicKeyInfrastructure', 'certificates', 'keyExchange'],
  'symmetric-asymmetric': ['encryptingData', 'encryptionTechnologies', 'keyExchange'],
  hashing: ['hashingDigitalSignatures'],
  'digital-signatures': ['hashingDigitalSignatures', 'blockchainTechnology'],
  obfuscation: ['obfuscation'],

  // 2.0 Threats, Vulnerabilities, and Mitigations
  'threat-actors': ['threatActors', 'commonThreatVectors'],
  'social-engineering': ['phishing', 'impersonation', 'wateringHoleAttacks', 'otherSocialEngineeringAttacks'],
  malware: ['overviewMalware', 'virusesWorms', 'spywareBloatware', 'otherMalwareTypes', 'maliciousCode'],
  'password-attacks': ['passwordAttacks', 'cryptographicAttacks'],
  'web-attacks': ['sqlInjection', 'crossSiteScripting', 'applicationAttacks', 'bufferOverflows', 'raceConditions'],
  'wireless-attacks': ['wirelessAttacks'],
  'network-attacks': ['onPathAttacks', 'replayAttacks', 'dnsAttacks', 'denialService'],
  'vulnerability-types': [
    'operatingSystemVulnerabilities',
    'hardwareVulnerabilities',
    'virtualizationVulnerabilities',
    'cloudSpecificVulnerabilities',
    'supplyChainVulnerabilities',
    'misconfigurationVulnerabilities',
    'mobileDeviceVulnerabilities',
    'zeroDayVulnerabilities',
    'memoryInjections',
    'maliciousUpdates',
  ],
  mitigations: ['mitigationTechniques', 'segmentationAccessControl', 'hardeningTechniques'],

  // 3.0 Security Architecture
  'cloud-models': ['cloudInfrastructures', 'otherInfrastructureConcepts', 'infrastructureConsiderations'],
  'security-zones': ['secureInfrastructures', 'networkInfrastructureConcepts', 'portSecurity'],
  firewalls: ['firewallTypes', 'firewalls', 'networkAppliances'],
  'ids-ips': ['intrusionPrevention', 'networkAppliances'],
  'vpn-tunneling': ['secureCommunication'],
  'data-states': ['statesData', 'dataTypesClassifications'],
  'data-protection': ['protectingData', 'dataTypesClassifications'],
  resilience: ['resiliency', 'capacityPlanning', 'recoveryTesting', 'powerResiliency'],
  backups: ['backups'],

  // 4.0 Security Operations
  hardening: ['secureBaselines', 'hardeningTargets', 'securingWirelessMobile', 'wirelessSecuritySettings', 'applicationSecurity'],
  'wireless-security': ['wirelessSecuritySettings', 'securingWirelessMobile', 'portSecurity'],
  'mobile-security': ['securingWirelessMobile', 'mobileDeviceVulnerabilities'],
  'application-security': ['applicationSecurity', 'secureBaselines'],
  'asset-management': ['assetManagement'],
  automation: ['scriptingAutomation'],
  'vulnerability-management': ['vulnerabilityScanning', 'analyzingVulnerabilities', 'vulnerabilityRemediation', 'threatIntelligence'],
  'siem-soar': ['securityMonitoring', 'securityTools', 'monitoringData', 'scriptingAutomation'],
  'email-security': ['emailSecurity', 'webFiltering'],
  'endpoint-security': ['endpointSecurity', 'operatingSystemSecurity'],
  'access-control-models': ['accessControls', 'identityAccessManagement'],
  authentication: ['multifactorAuthentication', 'passwordSecurity'],
  'federation-sso': ['identityAccessManagement'],
  'incident-response': ['incidentResponse', 'incidentPlanning'],
  forensics: ['digitalForensics', 'logData', 'indicatorsCompromise'],
  'secure-protocols': ['secureProtocols', 'secureCommunication'],

  // 5.0 Security Program Management
  governance: ['securityPolicies', 'securityStandards', 'securityProcedures', 'securityConsiderations', 'dataRolesResponsibilities'],
  'risk-management': ['riskManagement', 'riskAnalysis', 'riskManagementStrategies', 'businessImpactAnalysis'],
  'third-party-risk': ['thirdPartyRiskAssessment', 'agreementTypes'],
  'compliance-privacy': ['compliance', 'privacy'],
  'audits-pentest': ['auditsAssessments', 'penetrationTests', 'penetrationTesting', 'assetManagement'],
  'security-awareness': ['securityAwareness', 'userTraining'],
};

export function lecturesForTopic(topic: TopicId): LectureResource[] {
  return (TOPIC_LECTURES[topic] ?? []).map((id) => LECTURES[id]).filter(Boolean);
}

// A missed question sends you to its topic's lectures. Capped so the review
// panel stays a nudge, not a reading list.
export function lectureResourcesForQuestion(q: QuizQuestion): LectureResource[] {
  return lecturesForTopic(q.topic).slice(0, 3);
}
