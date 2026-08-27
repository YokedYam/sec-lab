// Objective 4.5, secure protocols. The Security+ version of a port drill.
//
// Net+ asks "what port is FTP". Security+ asks "they are using FTP, what should
// they use instead, and on what port". So this bank is built as pairs: the
// insecure protocol, its secure replacement, and the port that changes. That
// swap is the thing worth knowing cold.

export interface ProtocolPair {
  id: string;
  insecure: { abbr: string; full: string; port: string };
  secure: { abbr: string; full: string; port: string };
  transport: string;
  what: string;
  why: string; // why the insecure one is dangerous, in plain terms
  accept: string[]; // accepted spellings for the secure answer
}

export const PROTOCOL_PAIRS: ProtocolPair[] = [
  {
    id: 'telnet-ssh',
    insecure: { abbr: 'Telnet', full: 'Telnet', port: '23' },
    secure: { abbr: 'SSH', full: 'Secure Shell', port: '22' },
    transport: 'TCP',
    what: 'Remote command line access to a device',
    why: 'Telnet sends the login and every keystroke in cleartext. Anyone capturing the link reads the admin password.',
    accept: ['ssh', 'secure shell'],
  },
  {
    id: 'ftp-sftp',
    insecure: { abbr: 'FTP', full: 'File Transfer Protocol', port: '20/21' },
    secure: { abbr: 'SFTP', full: 'SSH File Transfer Protocol', port: '22' },
    transport: 'TCP',
    what: 'Moving files to and from a server',
    why: 'FTP credentials and file contents cross the wire in the clear.',
    accept: ['sftp', 'ssh file transfer protocol', 'secure ftp'],
  },
  {
    id: 'ftp-ftps',
    insecure: { abbr: 'FTP', full: 'File Transfer Protocol', port: '20/21' },
    secure: { abbr: 'FTPS', full: 'FTP Secure', port: '989/990' },
    transport: 'TCP',
    what: 'File transfer where the requirement says keep FTP but add TLS',
    why: 'FTPS is FTP wrapped in TLS. SFTP is a different protocol that rides SSH. The exam tests that they are not the same thing.',
    accept: ['ftps', 'ftp secure', 'ftp over tls', 'ftp over ssl'],
  },
  {
    id: 'http-https',
    insecure: { abbr: 'HTTP', full: 'Hypertext Transfer Protocol', port: '80' },
    secure: { abbr: 'HTTPS', full: 'HTTP Secure', port: '443' },
    transport: 'TCP',
    what: 'Web browsing',
    why: 'Plain HTTP exposes session cookies and form data to anyone on the path.',
    accept: ['https', 'http secure', 'http over tls', 'http over ssl'],
  },
  {
    id: 'imap-imaps',
    insecure: { abbr: 'IMAP', full: 'Internet Message Access Protocol', port: '143' },
    secure: { abbr: 'IMAPS', full: 'IMAP over TLS', port: '993' },
    transport: 'TCP',
    what: 'Reading mail while it stays on the server',
    why: 'Cleartext IMAP hands over the mailbox password and every message body.',
    accept: ['imaps', 'imap over tls', 'imap over ssl', 'secure imap'],
  },
  {
    id: 'pop3-pop3s',
    insecure: { abbr: 'POP3', full: 'Post Office Protocol v3', port: '110' },
    secure: { abbr: 'POP3S', full: 'POP3 over TLS', port: '995' },
    transport: 'TCP',
    what: 'Downloading mail off the server',
    why: 'Same exposure as IMAP. 110 to 995 is the pair to remember.',
    accept: ['pop3s', 'pops', 'pop3 over tls', 'pop3 over ssl', 'secure pop3'],
  },
  {
    id: 'smtp-submission',
    insecure: { abbr: 'SMTP', full: 'Simple Mail Transfer Protocol', port: '25' },
    secure: { abbr: 'SMTPS', full: 'SMTP with STARTTLS submission', port: '587' },
    transport: 'TCP',
    what: 'Sending mail from a client to its server',
    why: 'Port 25 is server to server and is frequently blocked outbound. Authenticated client submission belongs on 587 with TLS. 465 is the older implicit-TLS port.',
    accept: ['smtps', 'submission', 'smtp with starttls', 'starttls', 'secure smtp'],
  },
  {
    id: 'ldap-ldaps',
    insecure: { abbr: 'LDAP', full: 'Lightweight Directory Access Protocol', port: '389' },
    secure: { abbr: 'LDAPS', full: 'LDAP over SSL/TLS', port: '636' },
    transport: 'TCP',
    what: 'Querying a directory such as Active Directory',
    why: 'A cleartext bind exposes directory credentials. 389 to 636 shows up constantly.',
    accept: ['ldaps', 'ldap over tls', 'ldap over ssl', 'secure ldap'],
  },
  {
    id: 'snmp-v3',
    insecure: { abbr: 'SNMPv1/v2c', full: 'Simple Network Management Protocol v1 and v2c', port: '161' },
    secure: { abbr: 'SNMPv3', full: 'SNMP version 3', port: '161' },
    transport: 'UDP',
    what: 'Monitoring and managing network devices',
    why: 'v1 and v2c authenticate with a cleartext community string, and "public" is still out there. v3 adds real authentication and encryption. The port does not change, which is the trap.',
    accept: ['snmpv3', 'snmp v3', 'snmp version 3', 'snmp3'],
  },
  {
    id: 'dns-dnssec',
    insecure: { abbr: 'DNS', full: 'Domain Name System', port: '53' },
    secure: { abbr: 'DNSSEC', full: 'DNS Security Extensions', port: '53' },
    transport: 'UDP/TCP',
    what: 'Resolving names to addresses',
    why: 'DNSSEC signs records so a resolver can prove the answer was not forged. It provides integrity and origin authentication, not confidentiality. For confidentiality you want DoH or DoT.',
    accept: ['dnssec', 'dns security extensions'],
  },
  {
    id: 'rtp-srtp',
    insecure: { abbr: 'RTP', full: 'Real-time Transport Protocol', port: '5004' },
    secure: { abbr: 'SRTP', full: 'Secure Real-time Transport Protocol', port: '5004' },
    transport: 'UDP',
    what: 'Carrying voice and video media streams',
    why: 'Unencrypted RTP can be captured and replayed as audio. SRTP encrypts the media; SIP handles the call setup separately.',
    accept: ['srtp', 'secure rtp', 'secure real-time transport protocol'],
  },
  {
    id: 'tftp-scp',
    insecure: { abbr: 'TFTP', full: 'Trivial File Transfer Protocol', port: '69' },
    secure: { abbr: 'SCP', full: 'Secure Copy Protocol', port: '22' },
    transport: 'UDP for TFTP, TCP for SCP',
    what: 'Simple file copies, often network device configs and firmware',
    why: 'TFTP has no authentication at all. None. Anyone who can reach it can pull a router config.',
    accept: ['scp', 'secure copy', 'secure copy protocol', 'sftp'],
  },
  {
    id: 'nfs-kerberos',
    insecure: { abbr: 'NTP', full: 'Network Time Protocol', port: '123' },
    secure: { abbr: 'NTPsec', full: 'Secure Network Time Protocol', port: '123' },
    transport: 'UDP',
    what: 'Keeping clocks in sync',
    why: 'Time matters more than it looks. Skewed clocks break Kerberos authentication, certificate validation, and log correlation during an investigation.',
    accept: ['ntpsec', 'secure ntp', 'ntp sec'],
  },
];

// Ports that get memorized on their own, outside the insecure-to-secure pairs.
export interface StandalonePort {
  abbr: string;
  full: string;
  port: string;
  transport: string;
  note: string;
}

export const STANDALONE_PORTS: StandalonePort[] = [
  {
    abbr: 'RDP',
    full: 'Remote Desktop Protocol',
    port: '3389',
    transport: 'TCP',
    note: 'Never expose it straight to the internet. Put it behind a VPN or a gateway. A huge share of ransomware starts here.',
  },
  {
    abbr: 'Kerberos',
    full: 'Kerberos',
    port: '88',
    transport: 'TCP/UDP',
    note: 'The Active Directory authentication protocol. Ticket-based, and very sensitive to clock skew.',
  },
  {
    abbr: 'SQL Server',
    full: 'Microsoft SQL Server',
    port: '1433',
    transport: 'TCP',
    note: 'Database ports should never be reachable from the internet.',
  },
  {
    abbr: 'MySQL',
    full: 'MySQL',
    port: '3306',
    transport: 'TCP',
    note: 'Same rule. If a scan finds 3306 open externally, that is the finding.',
  },
  {
    abbr: 'Syslog',
    full: 'Syslog',
    port: '514',
    transport: 'UDP',
    note: 'Where logs ship to the SIEM. UDP 514 is unencrypted and lossy; TLS syslog on 6514 is the hardened version.',
  },
  {
    abbr: 'RADIUS',
    full: 'Remote Authentication Dial-In User Service',
    port: '1812/1813',
    transport: 'UDP',
    note: 'Used with 802.1X for network authentication. 1812 authentication, 1813 accounting.',
  },
  {
    abbr: 'IPsec IKE',
    full: 'Internet Key Exchange',
    port: '500',
    transport: 'UDP',
    note: 'VPN tunnel negotiation. NAT traversal moves to UDP 4500.',
  },
  {
    abbr: 'SMB',
    full: 'Server Message Block',
    port: '445',
    transport: 'TCP',
    note: 'Windows file sharing. Blocking 445 at the perimeter is standard, and it is the port WannaCry spread over.',
  },
];
