// The switch performance-based questions, in the shape the real exam uses.
//
// You get a topology, you click a switch to open its console, and you type
// `show` commands until you can see what is wrong. You do not fix it at the
// prompt. You answer two dropdowns per ticket: what the problem is, and what
// the solution is. Both dropdowns carry the same option list for every ticket,
// so recognising the symptom is the whole task.

import { makePort } from './switchSimData';
import type { Port, SwitchState } from './switchSimData';
import type { Diagram } from './ExamDiagram';

export interface Ticket {
  id: string;
  from: string;
  report: string;
  problem: string; // must match one of the scenario's problem options
  solution: string; // must match one of the scenario's solution options
  // the console that shows the evidence, and the command that reveals it
  evidenceOn: string;
  evidence: string;
  why: string;
}

export interface SwitchConsole {
  id: string;
  name: string;
  state: SwitchState;
  x: number;
  y: number;
}

export interface FaultScenario {
  id: string;
  title: string;
  lead: string;
  sectionLabel: string;
  scenario: string[];
  instructions: string[];
  footNote: string;
  diagram: Diagram;
  consoles: () => SwitchConsole[];
  tickets: Ticket[];
  problemOptions: string[];
  solutionOptions: string[];
  takeaway: string;
}

const MAC = (n: number) => `0050.56a1.0c${n.toString(16).padStart(2, '0')}`;

function base(hostname: string, ports: Port[], vlans: { id: number; name: string }[]): SwitchState {
  return {
    hostname,
    vlans,
    ports,
    svis: [{ vlan: 99, ip: null, mask: null, shutdown: true }],
    defaultGateway: null,
    mode: 'user',
    ctxPorts: [],
    ctxVlan: null,
  };
}

// ------------------------------------------------------- scenario 1: VLANs

const VLANS_A = [
  { id: 1, name: 'default' },
  { id: 10, name: 'SALES' },
  { id: 20, name: 'HR' },
  { id: 99, name: 'MGMT' },
];

export const VLAN_FAULT_SCENARIO: FaultScenario = {
  id: 'switch-vlan-fault-drill',
  title: 'Switch VLAN Troubleshooting',
  lead: 'Click a switch to open its console. Investigate with show commands, then answer both dropdowns for each ticket.',
  sectionLabel: 'Network Diagram for Company A',
  scenario: [
    'Company A runs two access switches. SW1 serves the first floor and SW2 serves the second floor, and the two are joined by a single trunk link on port 24 of each switch.',
    'VLAN 10 is Sales, VLAN 20 is HR, and VLAN 99 is the management VLAN. Both switches were working on Friday. Somebody made changes over the weekend without documenting them.',
    'Three tickets came in on Monday morning. The physical cabling has already been checked and ruled out by the desktop team.',
  ],
  instructions: [
    'Click SW1 or SW2 on the diagram to open its console, then type show commands to investigate. Type help for the list.',
    'For each ticket, choose the problem and then the solution from the dropdowns.',
    'Every ticket has exactly one correct problem and one correct solution. The same option lists appear on every ticket, so read the symptom carefully.',
    'You can type configuration commands too if you want to try the fix, but only the dropdown answers are scored.',
  ],
  footNote: 'Reset All Answers clears the dropdowns and puts both switches back the way you found them.',
  diagram: {
    ratio: 2.1,
    minWidth: 820,
    zones: [
      { id: 'f1', label: 'Floor 1', x: 3, y: 20, w: 44, h: 72, tone: 'blue', labelAlign: 'left' },
      { id: 'f2', label: 'Floor 2', x: 53, y: 20, w: 44, h: 72, tone: 'green', labelAlign: 'left' },
    ],
    nodes: [
      { id: 'rtr', label: 'Router', sub: 'gateway', icon: 'router', x: 25, y: 10 },
      { id: 'sw1', label: 'SW1', sub: 'Floor 1 access', icon: 'switch', x: 25, y: 42, open: 'sw1' },
      { id: 'sw2', label: 'SW2', sub: 'Floor 2 access', icon: 'switch', x: 75, y: 42, open: 'sw2' },
      { id: 'pca', label: 'PC-A', sub: 'Sales', icon: 'workstation', x: 11, y: 78 },
      { id: 'pcb', label: 'PC-B', sub: 'HR', icon: 'workstation', x: 25, y: 78 },
      { id: 'prn', label: 'Printer', sub: 'HR', icon: 'printer', x: 39, y: 78 },
      { id: 'pcc', label: 'PC-C', sub: 'Sales', icon: 'workstation', x: 64, y: 78 },
      { id: 'pcd', label: 'PC-D', sub: 'HR', icon: 'workstation', x: 86, y: 78 },
    ],
    links: [
      { from: 'rtr', to: 'sw1' },
      { from: 'sw1', to: 'sw2', label: 'Gi0/24 trunk Gi0/24' },
      { from: 'sw1', to: 'pca', route: 'vh', label: 'Gi0/1' },
      { from: 'sw1', to: 'pcb', label: 'Gi0/2' },
      { from: 'sw1', to: 'prn', route: 'vh', label: 'Gi0/3' },
      { from: 'sw2', to: 'pcc', route: 'vh', label: 'Gi0/1' },
      { from: 'sw2', to: 'pcd', route: 'vh', label: 'Gi0/2' },
    ],
  },
  consoles: () => [
    {
      id: 'sw1',
      name: 'SW1 Console',
      x: 180,
      y: 130,
      state: base(
        'SW1',
        [
          makePort('Gi0/1', { description: 'PC-A Sales', accessVlan: 10, neighbor: { label: 'PC-A', mac: MAC(1), duplex: 'full', speed: '1000' } }),
          // Fault 1: somebody shut this port and never brought it back.
          makePort('Gi0/2', { description: 'PC-B HR', accessVlan: 20, shutdown: true, neighbor: { label: 'PC-B', mac: MAC(2), duplex: 'full', speed: '1000' } }),
          makePort('Gi0/3', { description: 'HR Printer', accessVlan: 20, neighbor: { label: 'Printer', mac: MAC(3), duplex: 'full', speed: '100' } }),
          ...Array.from({ length: 20 }, (_, i) => makePort(`Gi0/${i + 4}`, { shutdown: true })),
          makePort('Gi0/24', {
            description: 'Trunk to SW2',
            mode: 'trunk',
            trunkAllowed: [10, 20, 99],
            trunkNative: 99,
            neighbor: { label: 'SW2', mac: MAC(24), duplex: 'full', speed: '1000' },
          }),
        ],
        VLANS_A.map((v) => ({ ...v })),
      ),
    },
    {
      id: 'sw2',
      name: 'SW2 Console',
      x: 300,
      y: 190,
      state: base(
        'SW2',
        [
          makePort('Gi0/1', { description: 'PC-C Sales', accessVlan: 10, neighbor: { label: 'PC-C', mac: MAC(5), duplex: 'full', speed: '1000' } }),
          // Fault 2: this HR port was left in VLAN 30, so PC-D lands on the wrong subnet.
          makePort('Gi0/2', { description: 'PC-D HR', accessVlan: 30, neighbor: { label: 'PC-D', mac: MAC(6), duplex: 'full', speed: '1000' } }),
          ...Array.from({ length: 21 }, (_, i) => makePort(`Gi0/${i + 3}`, { shutdown: true })),
          makePort('Gi0/24', {
            description: 'Trunk to SW1',
            mode: 'trunk',
            // Fault 3: VLAN 20 was pruned off this end of the trunk.
            trunkAllowed: [10, 99],
            trunkNative: 99,
            neighbor: { label: 'SW1', mac: MAC(24), duplex: 'full', speed: '1000' },
          }),
        ],
        [...VLANS_A.map((v) => ({ ...v })), { id: 30, name: 'VLAN0030' }],
      ),
    },
  ],
  problemOptions: [
    'The port and the attached device disagree on duplex',
    'The VLAN has not been created on the switch',
    'The switch port is administratively shut down',
    'Port security has placed the port in err-disabled state',
    'The native VLAN does not match on the two ends of the trunk',
    'The access port is assigned to the wrong VLAN',
    'The workstation has a static address outside its subnet',
    'VLAN 20 is not allowed across the trunk between the switches',
  ],
  solutionOptions: [
    'Reassign the port with switchport access vlan 20',
    'Hard-set duplex full on both the switch port and the device',
    'Clear the violation, then shutdown and no shutdown the port',
    'Enter interface configuration and issue no shutdown',
    'Return the workstation to DHCP',
    'Set the same native VLAN on both ends of the trunk',
    'Add the VLAN to the trunk with switchport trunk allowed vlan add 20',
    'Create the VLAN in global configuration with vlan 20',
  ],
  tickets: [
    {
      id: 't1',
      from: 'PC-B, Floor 1',
      report: 'No network at all and no link light on the workstation. The desktop team swapped the patch cable and the wall port with a known good pair and nothing changed.',
      problem: 'The switch port is administratively shut down',
      solution: 'Enter interface configuration and issue no shutdown',
      evidenceOn: 'sw1',
      evidence: 'show interfaces status',
      why: 'On SW1, Gi0/2 reads disabled rather than notconnect. That difference is the whole answer. Notconnect means nothing is plugged in or the cable is bad. Disabled means a human typed shutdown, and no amount of cable swapping will change it.',
    },
    {
      id: 't2',
      from: 'PC-D, Floor 2',
      report: 'Gets an IP address, but it is on a completely different subnet from the rest of HR. Cannot reach the HR file share or the HR printer.',
      problem: 'The access port is assigned to the wrong VLAN',
      solution: 'Reassign the port with switchport access vlan 20',
      evidenceOn: 'sw2',
      evidence: 'show vlan brief',
      why: 'On SW2, Gi0/2 is listed under VLAN 30 instead of VLAN 20. The port is up and the workstation is getting an address, just from the wrong VLAN’s DHCP scope. Getting an address proves the port works, which is exactly why this one gets misdiagnosed as a workstation problem.',
    },
    {
      id: 't3',
      from: 'HR team, Floor 2',
      report: 'HR machines on Floor 2 cannot reach the HR printer on Floor 1. Sales machines on Floor 2 reach everything on Floor 1 normally, and HR machines on Floor 1 print fine.',
      problem: 'VLAN 20 is not allowed across the trunk between the switches',
      solution: 'Add the VLAN to the trunk with switchport trunk allowed vlan add 20',
      evidenceOn: 'sw2',
      evidence: 'show interfaces trunk',
      why: 'One VLAN crosses the trunk and another does not, which points straight at the allowed list. SW2’s Gi0/24 allows 10 and 99 but not 20. Local HR traffic never leaves the switch so it still works, and that local-works-remote-fails pattern is the signature of a trunk problem.',
    },
  ],
  takeaway:
    'Every one of these was visible in show output within about thirty seconds, and every one of them looks like a workstation problem from the user’s desk. Disabled is not notconnect. An address from the wrong scope is still an address. And when local traffic works while the same traffic across the uplink fails, the trunk is the boundary you are looking for.',
};

// ------------------------------------------------ scenario 2: port faults

const VLANS_B = [
  { id: 1, name: 'default' },
  { id: 10, name: 'DATA' },
  { id: 20, name: 'VOICE' },
  { id: 99, name: 'MGMT' },
];

export const PORT_FAULT_SCENARIO: FaultScenario = {
  id: 'switch-port-fault-drill',
  title: 'Switch Port Troubleshooting',
  lead: 'One access switch, three tickets, and every answer is sitting in show output. Investigate, then fill in both dropdowns.',
  sectionLabel: 'Network Diagram for Company B',
  scenario: [
    'SW3 is the access switch for Company B’s open-plan office. Workstations sit in VLAN 10, IP phones sit in VLAN 20, and VLAN 99 is management.',
    'Port 24 is the uplink trunk to the router. The router side of that trunk is configured with native VLAN 99, and that side is known good and is not to be changed.',
    'Three tickets arrived this morning. Cabling has already been checked and ruled out.',
  ],
  instructions: [
    'Click SW3 on the diagram to open its console, then investigate with show commands. Type help for the list.',
    'For each ticket, choose the problem and then the solution from the dropdowns.',
    'The same option lists appear on every ticket. Only one pairing is right for each symptom.',
    'Configuration commands work at the prompt if you want to try the fix, but only the dropdowns are scored.',
  ],
  footNote: 'Reset All Answers clears the dropdowns and puts the switch back the way you found it.',
  diagram: {
    ratio: 2.2,
    minWidth: 800,
    zones: [
      { id: 'office', label: 'Company B office, VLAN 10 data and VLAN 20 voice', x: 3, y: 30, w: 94, h: 62, tone: 'blue', labelAlign: 'left' },
    ],
    nodes: [
      { id: 'rtr', label: 'Router', sub: 'native VLAN 99', icon: 'router', x: 50, y: 11 },
      { id: 'sw3', label: 'SW3', sub: 'access switch', icon: 'switch', x: 50, y: 48, open: 'sw3' },
      { id: 'ws5', label: 'Design PC', sub: 'Gi0/5, data', icon: 'workstation', x: 14, y: 80 },
      { id: 'ws8', label: 'Desk 8 PC', sub: 'Gi0/8, data', icon: 'workstation', x: 38, y: 80 },
      { id: 'ph12', label: 'IP Phone', sub: 'Gi0/12, voice', icon: 'phone', x: 62, y: 80 },
      { id: 'ws2', label: 'Desk 2 PC', sub: 'Gi0/2, data', icon: 'workstation', x: 86, y: 80 },
    ],
    links: [
      { from: 'rtr', to: 'sw3', label: 'Gi0/24 trunk' },
      { from: 'sw3', to: 'ws5', route: 'vh', label: 'Gi0/5' },
      { from: 'sw3', to: 'ws8', route: 'vh', label: 'Gi0/8' },
      { from: 'sw3', to: 'ph12', route: 'vh', label: 'Gi0/12' },
      { from: 'sw3', to: 'ws2', route: 'vh', label: 'Gi0/2' },
    ],
  },
  consoles: () => [
    {
      id: 'sw3',
      name: 'SW3 Console',
      x: 220,
      y: 150,
      state: base(
        'SW3',
        [
          makePort('Gi0/1', { shutdown: true }),
          makePort('Gi0/2', { description: 'Desk 2 PC', accessVlan: 10, neighbor: { label: 'Desk 2 PC', mac: MAC(2), duplex: 'full', speed: '1000' } }),
          makePort('Gi0/3', { shutdown: true }),
          makePort('Gi0/4', { shutdown: true }),
          // Fault 1: half duplex hard-set while the workstation negotiated full.
          makePort('Gi0/5', {
            description: 'Design PC',
            accessVlan: 10,
            duplex: 'half',
            neighbor: { label: 'Design PC', mac: MAC(5), duplex: 'full', speed: '1000' },
          }),
          makePort('Gi0/6', { shutdown: true }),
          makePort('Gi0/7', { shutdown: true }),
          // Fault 2: a hub behind the port tripped port security.
          makePort('Gi0/8', {
            description: 'Desk 8 PC',
            accessVlan: 10,
            portSecurity: true,
            maxMac: 1,
            errDisabled: true,
            neighbor: { label: 'Desk 8 PC', mac: MAC(8), duplex: 'full', speed: '1000' },
          }),
          ...Array.from({ length: 3 }, (_, i) => makePort(`Gi0/${i + 9}`, { shutdown: true })),
          makePort('Gi0/12', { description: 'IP Phone', accessVlan: 20, neighbor: { label: 'IP Phone', mac: MAC(12), duplex: 'full', speed: '100' } }),
          ...Array.from({ length: 11 }, (_, i) => makePort(`Gi0/${i + 13}`, { shutdown: true })),
          makePort('Gi0/24', {
            description: 'Uplink to Router',
            mode: 'trunk',
            trunkAllowed: [10, 20, 99],
            // Fault 3: this end was left on the default native VLAN 1 while the
            // router side is on 99.
            trunkNative: 1,
            neighbor: { label: 'Router', mac: MAC(24), duplex: 'full', speed: '1000' },
          }),
        ],
        VLANS_B.map((v) => ({ ...v })),
      ),
    },
  ],
  problemOptions: [
    'The switch port is administratively shut down',
    'Port security has placed the port in err-disabled state',
    'The VLAN has not been created on the switch',
    'The trunk is pruning the VLAN the traffic needs',
    'The port and the attached device disagree on duplex',
    'The access port is assigned to the wrong VLAN',
    'The native VLAN does not match on the two ends of the trunk',
    'The uplink has negotiated the wrong speed',
  ],
  solutionOptions: [
    'Set switchport trunk native vlan 99 on the switch end of the trunk',
    'Enter interface configuration and issue no shutdown',
    'Clear the violation, then shutdown and no shutdown the port',
    'Create the VLAN in global configuration',
    'Add the VLAN to the trunk allowed list',
    'Hard-set duplex full on both the switch port and the device, or return both to auto',
    'Reassign the port with switchport access vlan 10',
    'Hard-set speed 1000 on the uplink',
  ],
  tickets: [
    {
      id: 'p1',
      from: 'Design PC, Gi0/5',
      report: 'The link is up and the user can browse, but copying files to the server crawls and video calls break up. The problem gets worse the busier the link is.',
      problem: 'The port and the attached device disagree on duplex',
      solution: 'Hard-set duplex full on both the switch port and the device, or return both to auto',
      evidenceOn: 'sw3',
      evidence: 'show interfaces gi0/5',
      why: 'The interface counters carry the answer: late collisions climbing on a link that is up. Late collisions on a modern switched port almost always mean one side is running half duplex while the other runs full. The link works, which is what makes this one survive for months before anybody files a ticket.',
    },
    {
      id: 'p2',
      from: 'Desk 8 PC, Gi0/8',
      report: 'Worked yesterday. The user brought in a small switch from home so they could plug in a second laptop, and now the wall port is completely dead.',
      problem: 'Port security has placed the port in err-disabled state',
      solution: 'Clear the violation, then shutdown and no shutdown the port',
      evidenceOn: 'sw3',
      evidence: 'show port-security',
      why: 'Port security saw a second MAC address arrive on a port configured to allow one, and shut the port down. Show interfaces status reads err-disabled rather than disabled or notconnect. The trigger in the ticket is the giveaway: an extra device appeared, and then the port died.',
    },
    {
      id: 'p3',
      from: 'Network team',
      report: 'Untagged frames arriving from the router are landing in the wrong VLAN, and the switch is logging a mismatch on the uplink. The router side is known good and must not be changed.',
      problem: 'The native VLAN does not match on the two ends of the trunk',
      solution: 'Set switchport trunk native vlan 99 on the switch end of the trunk',
      evidenceOn: 'sw3',
      evidence: 'show interfaces trunk',
      why: 'Show interfaces trunk reports native VLAN 1 on Gi0/24 while the router end is documented as 99. Untagged traffic gets dropped into whatever each side calls native, so a mismatch quietly moves traffic between VLANs. That is a security problem as much as a connectivity one, and both ends have to agree.',
    },
  ],
  takeaway:
    'Three faults, three different show commands, and none of them is guessable from the ticket alone. A link that is up can still be broken (duplex). A dead port has three different meanings (disabled, notconnect, err-disabled) and only one of them is a security control doing its job. And a trunk mismatch does not break connectivity so much as silently put traffic in the wrong place.',
};

export const FAULT_SCENARIOS = [VLAN_FAULT_SCENARIO, PORT_FAULT_SCENARIO];
