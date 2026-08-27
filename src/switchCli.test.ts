import { describe, expect, it } from 'vitest';
import { runCommand } from './components/switchCli';
import { VLAN_FAULT_SCENARIO, PORT_FAULT_SCENARIO, FAULT_SCENARIOS } from './components/switchFaultScenarios';
import { prompt } from './components/switchSimData';
import type { SwitchState } from './components/switchSimData';

// Type a script into a switch the way a student would, one line at a time.
function type(start: SwitchState, script: string[]): { state: SwitchState; out: string[][] } {
  let state = start;
  const out: string[][] = [];
  for (const line of script) {
    const res = runCommand(state, line);
    state = res.state;
    out.push(res.out);
  }
  return { state, out };
}

const consoleFor = (scenarioId: string, consoleId: string): SwitchState => {
  const scenario = FAULT_SCENARIOS.find((s) => s.id === scenarioId)!;
  return scenario.consoles().find((c) => c.id === consoleId)!.state;
};

// Run a show command from privileged EXEC without the enable dance.
const show = (state: SwitchState, cmd: string): string =>
  runCommand({ ...state, mode: 'priv' }, cmd).out.join('\n');

describe('switch CLI modes', () => {
  it('walks up and down the mode ladder', () => {
    let s = consoleFor('switch-vlan-fault-drill', 'sw1');
    expect(prompt(s)).toBe('SW1>');
    s = runCommand(s, 'enable').state;
    expect(prompt(s)).toBe('SW1#');
    s = runCommand(s, 'conf t').state;
    expect(prompt(s)).toBe('SW1(config)#');
    s = runCommand(s, 'int gi0/1').state;
    expect(prompt(s)).toBe('SW1(config-if)#');
    s = runCommand(s, 'exit').state;
    expect(prompt(s)).toBe('SW1(config)#');
    s = runCommand(s, 'end').state;
    expect(prompt(s)).toBe('SW1#');
  });

  it('tells you to enable before showing anything', () => {
    const res = runCommand(consoleFor('switch-vlan-fault-drill', 'sw1'), 'show vlan brief');
    expect(res.out.join(' ')).toContain('enable');
  });

  it('accepts the abbreviations people actually type', () => {
    const { state } = type(consoleFor('switch-vlan-fault-drill', 'sw1'), ['en', 'conf t', 'int range gi0/4 - 6', 'sw mo acc', 'sw acc vl 10']);
    for (const id of ['Gi0/4', 'Gi0/5', 'Gi0/6']) {
      const p = state.ports.find((x) => x.id === id);
      expect(p?.mode).toBe('access');
      expect(p?.accessVlan).toBe(10);
    }
  });

  it('lets you jump between interfaces without typing exit', () => {
    const { state } = type(consoleFor('switch-vlan-fault-drill', 'sw1'), ['en', 'conf t', 'int gi0/4', 'switchport access vlan 10', 'int gi0/5', 'switchport access vlan 20']);
    expect(state.ports.find((p) => p.id === 'Gi0/4')?.accessVlan).toBe(10);
    expect(state.ports.find((p) => p.id === 'Gi0/5')?.accessVlan).toBe(20);
  });
});

describe('every fault is visible in show output', () => {
  it('scenario 1 ticket 1: the shut port reads disabled, not notconnect', () => {
    const out = show(consoleFor('switch-vlan-fault-drill', 'sw1'), 'show interfaces status');
    const row = out.split('\n').find((l) => l.startsWith('Gi0/2'))!;
    expect(row).toContain('disabled');
    expect(row).not.toContain('notconnect');
  });

  it('scenario 1 ticket 2: the HR port is listed under the wrong VLAN', () => {
    const out = show(consoleFor('switch-vlan-fault-drill', 'sw2'), 'show vlan brief');
    const lines = out.split('\n');
    const vlan30 = lines.find((l) => l.startsWith('30 '))!;
    const vlan20 = lines.find((l) => l.startsWith('20 '))!;
    expect(vlan30).toContain('Gi0/2');
    expect(vlan20).not.toContain('Gi0/2');
  });

  it('scenario 1 ticket 3: the trunk allows 10 and 99 but not 20', () => {
    const out = show(consoleFor('switch-vlan-fault-drill', 'sw2'), 'show interfaces trunk');
    expect(out).toContain('10,99');
    expect(out).not.toContain('10,20,99');
  });

  it('scenario 1: the other end of the same trunk is fine, so the fault is one-sided', () => {
    const out = show(consoleFor('switch-vlan-fault-drill', 'sw1'), 'show interfaces trunk');
    expect(out).toContain('10,20,99');
  });

  it('scenario 2 ticket 1: the duplex mismatch shows late collisions on an up link', () => {
    const out = show(consoleFor('switch-port-fault-drill', 'sw3'), 'show interfaces gi0/5');
    expect(out).toContain('line protocol is up');
    expect(out).toContain('late collision');
    expect(out).not.toContain('0 collisions');
  });

  it('scenario 2 ticket 1: a healthy port on the same switch has no collisions', () => {
    const out = show(consoleFor('switch-port-fault-drill', 'sw3'), 'show interfaces gi0/2');
    expect(out).toContain('0 collisions');
  });

  it('scenario 2 ticket 2: the err-disabled port is distinguishable from a shut one', () => {
    const state = consoleFor('switch-port-fault-drill', 'sw3');
    const status = show(state, 'show interfaces status').split('\n');
    expect(status.find((l) => l.startsWith('Gi0/8'))).toContain('err-disabled');
    expect(status.find((l) => l.startsWith('Gi0/1 '))).toContain('disabled');
    const psec = show(state, 'show port-security');
    expect(psec).toContain('Gi0/8');
    expect(psec).toContain('err-disable');
  });

  it('scenario 2 ticket 3: the trunk native VLAN is 1 while the router side is 99', () => {
    const out = show(consoleFor('switch-port-fault-drill', 'sw3'), 'show interfaces trunk');
    const row = out.split('\n').find((l) => l.startsWith('Gi0/24'))!;
    expect(row.trim().endsWith('1')).toBe(true);
  });
});

describe('the answer keys are internally consistent', () => {
  it('every ticket answer appears in its scenario dropdown lists', () => {
    for (const scenario of FAULT_SCENARIOS) {
      for (const t of scenario.tickets) {
        expect(scenario.problemOptions).toContain(t.problem);
        expect(scenario.solutionOptions).toContain(t.solution);
      }
    }
  });

  it('no two tickets in a scenario share a problem or a solution', () => {
    for (const scenario of FAULT_SCENARIOS) {
      const problems = scenario.tickets.map((t) => t.problem);
      const solutions = scenario.tickets.map((t) => t.solution);
      expect(new Set(problems).size).toBe(problems.length);
      expect(new Set(solutions).size).toBe(solutions.length);
    }
  });

  it('each scenario offers more options than tickets, so guessing is punished', () => {
    for (const scenario of FAULT_SCENARIOS) {
      expect(scenario.problemOptions.length).toBeGreaterThan(scenario.tickets.length + 2);
      expect(scenario.solutionOptions.length).toBeGreaterThan(scenario.tickets.length + 2);
    }
  });

  it('every ticket names a console that exists in its scenario', () => {
    for (const scenario of FAULT_SCENARIOS) {
      const ids = scenario.consoles().map((c) => c.id);
      for (const t of scenario.tickets) expect(ids).toContain(t.evidenceOn);
    }
  });

  it('every diagram node that opens a window has a console behind it', () => {
    for (const scenario of FAULT_SCENARIOS) {
      const ids = scenario.consoles().map((c) => c.id);
      for (const n of scenario.diagram.nodes) {
        if (n.open) expect(ids).toContain(n.open);
      }
    }
  });

  it('the evidence command each ticket names actually returns output', () => {
    for (const scenario of FAULT_SCENARIOS) {
      for (const t of scenario.tickets) {
        const state = scenario.consoles().find((c) => c.id === t.evidenceOn)!.state;
        const out = show(state, t.evidence);
        expect(out.length).toBeGreaterThan(0);
        expect(out).not.toContain('Invalid input');
      }
    }
  });
});

describe('the faults can still be fixed at the prompt', () => {
  it('scenario 1 fixes apply cleanly', () => {
    const { state } = type(consoleFor('switch-vlan-fault-drill', 'sw2'), [
      'enable',
      'configure terminal',
      'interface gi0/2',
      'switchport access vlan 20',
      'interface gi0/24',
      'switchport trunk allowed vlan add 20',
      'end',
    ]);
    expect(state.ports.find((p) => p.id === 'Gi0/2')?.accessVlan).toBe(20);
    expect(state.ports.find((p) => p.id === 'Gi0/24')?.trunkAllowed).toContain(20);
  });

  it('no shutdown clears an err-disabled port', () => {
    const { state } = type(consoleFor('switch-port-fault-drill', 'sw3'), ['enable', 'configure terminal', 'interface gi0/8', 'shutdown', 'no shutdown', 'end']);
    const p = state.ports.find((x) => x.id === 'Gi0/8')!;
    expect(p.errDisabled).toBe(false);
    expect(p.shutdown).toBe(false);
  });

  it('setting the native VLAN fixes the mismatch', () => {
    const { state } = type(consoleFor('switch-port-fault-drill', 'sw3'), ['enable', 'configure terminal', 'interface gi0/24', 'switchport trunk native vlan 99', 'end']);
    expect(state.ports.find((p) => p.id === 'Gi0/24')?.trunkNative).toBe(99);
  });
});

describe('answer positions are not a pattern', () => {
  // The dropdowns are shuffled per ticket at render time. These checks guard the
  // data underneath, so the drill stays honest even if the shuffling is ever
  // removed: the correct answers must not sit in the same slots down the page,
  // and they must not all be clustered at the top of the declared list.
  it('does not put every ticket answer in the same slot as the ticket above', () => {
    for (const scenario of FAULT_SCENARIOS) {
      const problemSlots = scenario.tickets.map((t) => scenario.problemOptions.indexOf(t.problem));
      const solutionSlots = scenario.tickets.map((t) => scenario.solutionOptions.indexOf(t.solution));
      // "answer N is at slot N" straight down the page is the pattern to avoid
      const problemsInOrder = problemSlots.every((slot, i) => slot === i);
      const solutionsInOrder = solutionSlots.every((slot, i) => slot === i);
      expect(problemsInOrder && solutionsInOrder, `${scenario.id} lines its answers up with its tickets`).toBe(false);
    }
  });

  it('spreads the answers through the option list rather than bunching them at the top', () => {
    for (const scenario of FAULT_SCENARIOS) {
      const slots = scenario.tickets.map((t) => scenario.problemOptions.indexOf(t.problem));
      expect(Math.max(...slots), `${scenario.id} keeps every answer near the top`).toBeGreaterThanOrEqual(
        scenario.tickets.length,
      );
    }
  });

  it('never uses the same problem or solution twice in one scenario', () => {
    for (const scenario of FAULT_SCENARIOS) {
      const problems = scenario.tickets.map((t) => t.problem);
      expect(new Set(problems).size).toBe(problems.length);
    }
  });
});

describe('scenario shape', () => {
  it('both scenarios are wired up', () => {
    expect(FAULT_SCENARIOS.map((s) => s.id)).toEqual([VLAN_FAULT_SCENARIO.id, PORT_FAULT_SCENARIO.id]);
    for (const s of FAULT_SCENARIOS) {
      expect(s.tickets.length).toBeGreaterThanOrEqual(3);
      expect(s.consoles().length).toBeGreaterThanOrEqual(1);
    }
  });
});
