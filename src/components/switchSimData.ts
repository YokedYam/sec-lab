// The switch the CLI drills run on.
//
// Nothing here is scripted. The switch holds real state, every command is
// parsed against it, and every `show` command renders that state at the moment
// you ask. Break something and the output tells on you, the same way it would
// on a real box. That is the whole point: Johnny missed three switch PBQs on
// the real exam because he had never typed these commands, and reading about
// them does not fix that.

export type PortMode = 'access' | 'trunk';
export type Duplex = 'auto' | 'half' | 'full';
export type Speed = 'auto' | '10' | '100' | '1000';

export interface Neighbor {
  label: string;
  mac: string;
  duplex: Exclude<Duplex, 'auto'>;
  speed: Exclude<Speed, 'auto'>;
}

export interface Port {
  id: string; // canonical short form, e.g. 'Gi0/1'
  description: string;
  mode: PortMode;
  accessVlan: number;
  voiceVlan: number | null;
  trunkAllowed: number[];
  trunkNative: number;
  shutdown: boolean;
  errDisabled: boolean;
  duplex: Duplex;
  speed: Speed;
  portSecurity: boolean;
  maxMac: number;
  neighbor: Neighbor | null; // what is physically plugged in, if anything
}

export interface Vlan {
  id: number;
  name: string;
}

export interface Svi {
  vlan: number;
  ip: string | null;
  mask: string | null;
  shutdown: boolean;
}

export type CliMode = 'user' | 'priv' | 'config' | 'config-if' | 'config-vlan';

export interface SwitchState {
  hostname: string;
  vlans: Vlan[];
  ports: Port[];
  svis: Svi[];
  defaultGateway: string | null;
  mode: CliMode;
  // which interfaces the config-if context is editing (a range edits several)
  ctxPorts: string[];
  ctxVlan: number | null;
}

// ------------------------------------------------------------ port helpers

// Everything after the letters is the slot/port, so gi0/1, g0/1,
// GigabitEthernet0/1 and gigabit0/1 all mean the same physical port.
export function canonPort(raw: string): string | null {
  const m = raw.trim().toLowerCase().match(/^(g|gi|gig|gigabitethernet|gigabit|f|fa|fast|fastethernet|e|eth|ethernet)\s*(\d+)\/(\d+)$/);
  if (!m) return null;
  const fast = m[1].startsWith('f');
  const eth = m[1] === 'e' || m[1] === 'eth' || m[1] === 'ethernet';
  const prefix = fast ? 'Fa' : eth ? 'Et' : 'Gi';
  return `${prefix}${m[2]}/${m[3]}`;
}

export function longPortName(id: string): string {
  if (id.startsWith('Fa')) return `FastEthernet${id.slice(2)}`;
  if (id.startsWith('Et')) return `Ethernet${id.slice(2)}`;
  return `GigabitEthernet${id.slice(2)}`;
}

// `interface range gi0/1 - 8` and `gi0/1-8` both expand to eight ports.
export function expandRange(raw: string): string[] | null {
  const cleaned = raw.trim().replace(/\s*-\s*/g, '-');
  const m = cleaned.match(/^(.*?\d+\/)(\d+)-(\d+)$/);
  if (!m) {
    const one = canonPort(cleaned);
    return one ? [one] : null;
  }
  const first = canonPort(`${m[1]}${m[2]}`);
  if (!first) return null;
  const stem = first.slice(0, first.lastIndexOf('/') + 1);
  const from = Number(m[2]);
  const to = Number(m[3]);
  if (to < from) return null;
  const out: string[] = [];
  for (let i = from; i <= to; i++) out.push(`${stem}${i}`);
  return out;
}

export function parseVlanList(raw: string): number[] | null {
  const out = new Set<number>();
  for (const chunk of raw.split(',')) {
    const part = chunk.trim();
    if (!part) continue;
    const range = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const a = Number(range[1]);
      const b = Number(range[2]);
      if (a < 1 || b > 4094 || b < a) return null;
      for (let i = a; i <= b; i++) out.add(i);
      continue;
    }
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 1 || n > 4094) return null;
    out.add(n);
  }
  return out.size ? [...out].sort((a, b) => a - b) : null;
}

// A port is only really passing traffic when it is enabled, not err-disabled,
// and has something on the other end.
export function portStatus(p: Port): 'connected' | 'notconnect' | 'disabled' | 'err-disabled' {
  if (p.errDisabled) return 'err-disabled';
  if (p.shutdown) return 'disabled';
  return p.neighbor ? 'connected' : 'notconnect';
}

export function isDuplexMismatch(p: Port): boolean {
  if (!p.neighbor || portStatus(p) !== 'connected') return false;
  const mine = p.duplex === 'auto' ? p.neighbor.duplex : p.duplex;
  // Auto on one side and a hard setting on the other is the classic mismatch:
  // autonegotiation fails, that side falls back to half, the other stays full.
  if (p.duplex === 'auto' && p.neighbor.duplex === 'full') return false;
  return mine !== p.neighbor.duplex;
}

// ---------------------------------------------------------- state builders

export function makePort(id: string, over: Partial<Port> = {}): Port {
  return {
    id,
    description: '',
    mode: 'access',
    accessVlan: 1,
    voiceVlan: null,
    trunkAllowed: [],
    trunkNative: 1,
    shutdown: false,
    errDisabled: false,
    duplex: 'auto',
    speed: 'auto',
    portSecurity: false,
    maxMac: 1,
    neighbor: null,
    ...over,
  };
}

export function cloneState(s: SwitchState): SwitchState {
  return {
    ...s,
    vlans: s.vlans.map((v) => ({ ...v })),
    ports: s.ports.map((p) => ({ ...p, trunkAllowed: p.trunkAllowed.slice(), neighbor: p.neighbor ? { ...p.neighbor } : null })),
    svis: s.svis.map((v) => ({ ...v })),
    ctxPorts: s.ctxPorts.slice(),
  };
}

export function prompt(s: SwitchState): string {
  const h = s.hostname;
  switch (s.mode) {
    case 'user':
      return `${h}>`;
    case 'priv':
      return `${h}#`;
    case 'config':
      return `${h}(config)#`;
    case 'config-if':
      return s.ctxPorts.length > 1 ? `${h}(config-if-range)#` : `${h}(config-if)#`;
    case 'config-vlan':
      return `${h}(config-vlan)#`;
  }
}

export function vlanName(s: SwitchState, id: number): string {
  const v = s.vlans.find((x) => x.id === id);
  if (v) return v.name;
  return id === 1 ? 'default' : `VLAN${String(id).padStart(4, '0')}`;
}

export function activeVlanIds(s: SwitchState): number[] {
  return s.vlans.map((v) => v.id).sort((a, b) => a - b);
}

// -------------------------------------------------------------- show output

function pad(s: string, n: number): string {
  return s.length >= n ? s.slice(0, n) : s + ' '.repeat(n - s.length);
}

export function showVlanBrief(s: SwitchState): string[] {
  const lines = ['VLAN Name                             Status    Ports', '---- -------------------------------- --------- -------------------------------'];
  for (const v of [...s.vlans].sort((a, b) => a.id - b.id)) {
    const members = s.ports
      .filter((p) => p.mode === 'access' && p.accessVlan === v.id)
      .map((p) => p.id);
    // Real IOS wraps the port list; one wrap is enough to look right.
    const first = members.slice(0, 4).join(', ');
    lines.push(`${pad(String(v.id), 5)}${pad(v.name, 33)}${pad('active', 10)}${first}`);
    for (let i = 4; i < members.length; i += 4) {
      lines.push(`${' '.repeat(48)}${members.slice(i, i + 4).join(', ')}`);
    }
  }
  return lines;
}

export function showInterfacesStatus(s: SwitchState): string[] {
  const lines = ['Port      Name               Status       Vlan       Duplex  Speed   Type', '--------- ------------------ ------------ ---------- ------  -----   ----'];
  for (const p of s.ports) {
    const vlanCol = p.mode === 'trunk' ? 'trunk' : String(p.accessVlan);
    const status = portStatus(p);
    const duplex = portStatus(p) === 'connected' ? (p.duplex === 'auto' ? `a-${p.neighbor?.duplex ?? 'full'}` : p.duplex) : p.duplex === 'auto' ? 'auto' : p.duplex;
    const speed = portStatus(p) === 'connected' ? (p.speed === 'auto' ? `a-${p.neighbor?.speed ?? '1000'}` : p.speed) : p.speed === 'auto' ? 'auto' : p.speed;
    lines.push(
      `${pad(p.id, 10)}${pad(p.description.slice(0, 17), 19)}${pad(status, 13)}${pad(vlanCol, 11)}${pad(duplex, 8)}${pad(speed, 8)}10/100/1000BaseTX`,
    );
  }
  return lines;
}

export function showMacTable(s: SwitchState): string[] {
  const lines = [
    '          Mac Address Table',
    '-------------------------------------------',
    '',
    'Vlan    Mac Address       Type        Ports',
    '----    -----------       --------    -----',
  ];
  let count = 0;
  for (const p of s.ports) {
    if (portStatus(p) !== 'connected' || !p.neighbor) continue;
    const vlan = p.mode === 'trunk' ? p.trunkNative : p.accessVlan;
    lines.push(`${pad(String(vlan), 8)}${pad(p.neighbor.mac, 18)}${pad('DYNAMIC', 12)}${p.id}`);
    count++;
  }
  lines.push(`Total Mac Addresses for this criterion: ${count}`);
  return lines;
}

export function showInterfaceDetail(s: SwitchState, id: string): string[] {
  const p = s.ports.find((x) => x.id === id);
  if (!p) return [`% Invalid input detected`];
  const status = portStatus(p);
  const lineProto = status === 'connected' ? 'up' : 'down';
  const admin = p.errDisabled
    ? 'down (err-disabled)'
    : p.shutdown
      ? 'administratively down'
      : status === 'connected'
        ? 'up'
        : 'down';
  const mismatch = isDuplexMismatch(p);
  const duplex = p.duplex === 'auto' ? (mismatch ? 'Half-duplex' : `${p.neighbor?.duplex === 'half' ? 'Half' : 'Full'}-duplex`) : p.duplex === 'half' ? 'Half-duplex' : 'Full-duplex';
  const speed = p.speed === 'auto' ? `${p.neighbor?.speed ?? '1000'}Mb/s` : `${p.speed}Mb/s`;
  return [
    `${longPortName(p.id)} is ${admin}, line protocol is ${lineProto}`,
    `  Hardware is Gigabit Ethernet, address is ${p.neighbor?.mac ?? '0000.0000.0000'}`,
    `  Description: ${p.description || 'not set'}`,
    `  MTU 1500 bytes, BW 1000000 Kbit, DLY 10 usec`,
    `  ${duplex}, ${speed}, media type is 10/100/1000BaseTX`,
    `  Switchport mode: ${p.mode}${p.mode === 'access' ? ` (VLAN ${p.accessVlan})` : ` (native ${p.trunkNative})`}`,
    `  Last input never, output never, output hang never`,
    `     ${mismatch ? 5813 : 0} input errors, ${mismatch ? 5813 : 0} CRC, 0 frame, 0 overrun`,
    `     0 output errors, ${mismatch ? 4471 : 0} collisions, ${mismatch ? 3902 : 0} late collision`,
  ];
}

export function showPortSecurity(s: SwitchState): string[] {
  const lines = [
    'Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action',
    '                (Count)       (Count)         (Count)',
    '---------------------------------------------------------------------------',
  ];
  const secured = s.ports.filter((p) => p.portSecurity);
  for (const p of secured) {
    const violations = p.errDisabled ? 1 : 0;
    const current = p.errDisabled ? p.maxMac + 1 : p.neighbor ? 1 : 0;
    lines.push(`${pad(p.id, 13)}${pad(String(p.maxMac), 15)}${pad(String(current), 13)}${pad(String(violations), 19)}Shutdown`);
  }
  if (!secured.length) lines.push('  (no interfaces have port security enabled)');
  lines.push('---------------------------------------------------------------------------');
  const down = secured.filter((p) => p.errDisabled);
  if (down.length) {
    lines.push('');
    for (const p of down) {
      lines.push('%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by an');
      lines.push(`  unexpected MAC address on ${longPortName(p.id)}. Port put into err-disable state.`);
    }
  }
  return lines;
}

export function showIpIntBrief(s: SwitchState): string[] {
  const lines = ['Interface              IP-Address      OK? Method Status                Protocol', '---------------------- --------------- --- ------ --------------------- --------'];
  for (const v of s.svis) {
    const up = !v.shutdown && v.ip ? 'up' : 'administratively down';
    lines.push(`${pad(`Vlan${v.vlan}`, 23)}${pad(v.ip ?? 'unassigned', 16)}${pad(v.ip ? 'YES' : 'YES', 4)}${pad(v.ip ? 'manual' : 'unset', 7)}${pad(up, 22)}${!v.shutdown && v.ip ? 'up' : 'down'}`);
  }
  for (const p of s.ports) {
    const st = portStatus(p);
    lines.push(
      `${pad(longPortName(p.id), 23)}${pad('unassigned', 16)}${pad('YES', 4)}${pad('unset', 7)}${pad(st === 'disabled' ? 'administratively down' : st === 'connected' ? 'up' : 'down', 22)}${st === 'connected' ? 'up' : 'down'}`,
    );
  }
  return lines;
}

export function showRunningConfig(s: SwitchState): string[] {
  const out = ['Building configuration...', '', 'Current configuration : 1893 bytes', '!', 'version 15.2', `hostname ${s.hostname}`, '!'];
  for (const v of [...s.vlans].sort((a, b) => a.id - b.id)) {
    if (v.id === 1) continue;
    out.push(`vlan ${v.id}`, ` name ${v.name}`, '!');
  }
  for (const p of s.ports) {
    out.push(`interface ${longPortName(p.id)}`);
    if (p.description) out.push(` description ${p.description}`);
    if (p.mode === 'trunk') {
      out.push(' switchport mode trunk');
      if (p.trunkAllowed.length) out.push(` switchport trunk allowed vlan ${p.trunkAllowed.join(',')}`);
      if (p.trunkNative !== 1) out.push(` switchport trunk native vlan ${p.trunkNative}`);
    } else {
      out.push(' switchport mode access');
      if (p.accessVlan !== 1) out.push(` switchport access vlan ${p.accessVlan}`);
      if (p.voiceVlan) out.push(` switchport voice vlan ${p.voiceVlan}`);
    }
    if (p.portSecurity) {
      out.push(' switchport port-security');
      if (p.maxMac !== 1) out.push(` switchport port-security maximum ${p.maxMac}`);
    }
    if (p.speed !== 'auto') out.push(` speed ${p.speed}`);
    if (p.duplex !== 'auto') out.push(` duplex ${p.duplex}`);
    if (p.shutdown) out.push(' shutdown');
    out.push('!');
  }
  for (const v of s.svis) {
    out.push(`interface Vlan${v.vlan}`);
    if (v.ip && v.mask) out.push(` ip address ${v.ip} ${v.mask}`);
    else out.push(' no ip address');
    if (v.shutdown) out.push(' shutdown');
    out.push('!');
  }
  if (s.defaultGateway) out.push(`ip default-gateway ${s.defaultGateway}`, '!');
  out.push('end');
  return out;
}

export const HELP_TEXT = [
  'Commands this switch understands (abbreviations work: conf t, int gi0/1, sh vlan br)',
  '',
  '  MOVING AROUND',
  '    enable                                 user EXEC  -> privileged EXEC (#)',
  '    configure terminal                     privileged -> global config',
  '    interface <gi0/1>                      global     -> interface config',
  '    interface range <gi0/1 - 8>            edit several ports at once',
  '    vlan <id>                              global     -> vlan config',
  '    exit                                   back one level        end / Ctrl-Z: back to #',
  '',
  '  CONFIGURING',
  '    hostname <name>',
  '    vlan <id>  then  name <text>',
  '    switchport mode access | trunk',
  '    switchport access vlan <id>',
  '    switchport voice vlan <id>',
  '    switchport trunk allowed vlan <list>   also: allowed vlan add <list>',
  '    switchport trunk native vlan <id>',
  '    switchport port-security                also: port-security maximum <n>',
  '    speed auto|10|100|1000     duplex auto|half|full',
  '    description <text>',
  '    shutdown / no shutdown                  "no" reverses most commands',
  '    interface vlan <id>  then  ip address <addr> <mask>',
  '    ip default-gateway <addr>',
  '',
  '  VERIFYING (privileged EXEC)',
  '    show running-config          show vlan brief',
  '    show interfaces status       show interfaces <gi0/1>',
  '    show mac address-table       show ip interface brief',
  '    show interfaces trunk        show port-security',
  '',
  '  help / ?                                  this list',
];
