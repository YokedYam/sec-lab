// The command parser for the switch drills.
//
// One pure function: hand it the switch and a line the student typed, get back
// a new switch and the lines the console should print. Everything the exam's
// switch PBQs expect is here, including the abbreviations everybody actually
// types (`conf t`, `int gi0/1`, `sh vlan br`), because refusing those would
// teach a habit the real CLI does not punish.

import {
  HELP_TEXT,
  canonPort,
  cloneState,
  expandRange,
  longPortName,
  parseVlanList,
  showInterfaceDetail,
  showInterfacesStatus,
  showIpIntBrief,
  showMacTable,
  showPortSecurity,
  showRunningConfig,
  showVlanBrief,
} from './switchSimData';
import type { Duplex, Speed, SwitchState } from './switchSimData';

export interface CliResult {
  state: SwitchState;
  out: string[];
}

// True when `typed` is a valid abbreviation of `full`. IOS accepts any prefix
// that is not ambiguous; `min` is where this switch draws that line.
function ab(typed: string, full: string, min: number): boolean {
  const t = typed.toLowerCase();
  return t.length >= min && full.startsWith(t);
}

const BAD = '% Invalid input detected at \'^\' marker.';
const INCOMPLETE = '% Incomplete command.';

function wrongMode(): string[] {
  return [BAD];
}

function isMask(s: string): boolean {
  const parts = s.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const bits = parts.map((n) => n.toString(2).padStart(8, '0')).join('');
  return /^1*0*$/.test(bits);
}

function isIpv4(s: string): boolean {
  const parts = s.split('.').map(Number);
  return parts.length === 4 && parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255) && s.split('.').every((p) => /^\d{1,3}$/.test(p));
}

export function runCommand(prev: SwitchState, raw: string): CliResult {
  const line = raw.trim().replace(/\s+/g, ' ');
  const s = cloneState(prev);
  if (!line) return { state: s, out: [] };

  const tok = line.split(' ');
  const w = tok.map((t) => t.toLowerCase());
  const head = w[0];

  // ---------------------------------------------------------------- global
  if (head === 'help' || head === '?') return { state: s, out: HELP_TEXT };

  if (head === 'end' || head === '^z') {
    if (s.mode === 'user') return { state: s, out: wrongMode() };
    s.mode = 'priv';
    s.ctxPorts = [];
    s.ctxVlan = null;
    return { state: s, out: [] };
  }

  if (ab(head, 'exit', 3) || ab(head, 'quit', 4)) {
    if (s.mode === 'config-if' || s.mode === 'config-vlan') {
      s.mode = 'config';
      s.ctxPorts = [];
      s.ctxVlan = null;
    } else if (s.mode === 'config') {
      s.mode = 'priv';
    } else if (s.mode === 'priv') {
      s.mode = 'user';
    }
    return { state: s, out: [] };
  }

  if (ab(head, 'enable', 2)) {
    if (s.mode !== 'user') return { state: s, out: [] };
    s.mode = 'priv';
    return { state: s, out: [] };
  }

  if (ab(head, 'disable', 4)) {
    s.mode = 'user';
    return { state: s, out: [] };
  }

  // --------------------------------------------------------- user EXEC gate
  if (s.mode === 'user') {
    if (ab(head, 'show', 2)) {
      return { state: s, out: ['% Not enough privileges. Type "enable" first to reach privileged EXEC (the # prompt).'] };
    }
    return { state: s, out: [BAD] };
  }

  // ---------------------------------------------------------------- show
  if (ab(head, 'show', 2)) {
    if (s.mode !== 'priv') {
      return { state: s, out: ['% Run show commands from privileged EXEC. Type "end" to get back to the # prompt.'] };
    }
    const a = w[1] ?? '';
    const b = w[2] ?? '';
    if (!a) return { state: s, out: [INCOMPLETE] };

    if (ab(a, 'running-config', 3) || (ab(a, 'run', 3) && !b)) return { state: s, out: showRunningConfig(s) };
    if (ab(a, 'startup-config', 5)) return { state: s, out: showRunningConfig(s) };
    if (ab(a, 'vlan', 1)) {
      if (!b || ab(b, 'brief', 1)) return { state: s, out: showVlanBrief(s) };
      return { state: s, out: showVlanBrief(s) };
    }
    if (ab(a, 'mac', 3)) return { state: s, out: showMacTable(s) };
    if (ab(a, 'port-security', 4)) return { state: s, out: showPortSecurity(s) };
    if (ab(a, 'interfaces', 3) || ab(a, 'interface', 3)) {
      if (!b) return { state: s, out: showInterfacesStatus(s) };
      if (ab(b, 'status', 2)) return { state: s, out: showInterfacesStatus(s) };
      if (ab(b, 'trunk', 2)) {
        const lines = ['Port        Mode         Encapsulation  Status        Native vlan'];
        for (const p of s.ports.filter((x) => x.mode === 'trunk')) {
          lines.push(`${p.id.padEnd(12)}on           802.1q         trunking      ${p.trunkNative}`);
        }
        lines.push('', 'Port        Vlans allowed on trunk');
        for (const p of s.ports.filter((x) => x.mode === 'trunk')) {
          lines.push(`${p.id.padEnd(12)}${p.trunkAllowed.length ? p.trunkAllowed.join(',') : '1-4094'}`);
        }
        return { state: s, out: lines };
      }
      const id = canonPort(tok.slice(2).join(' '));
      if (!id) return { state: s, out: [BAD] };
      return { state: s, out: showInterfaceDetail(s, id) };
    }
    if (ab(a, 'ip', 2)) {
      if (ab(b, 'interface', 3)) return { state: s, out: showIpIntBrief(s) };
      return { state: s, out: [BAD] };
    }
    return { state: s, out: [BAD] };
  }

  // ------------------------------------------------------ entering config
  if (ab(head, 'configure', 4)) {
    if (s.mode !== 'priv') return { state: s, out: [BAD] };
    if (w[1] && !ab(w[1], 'terminal', 1)) return { state: s, out: [BAD] };
    s.mode = 'config';
    return { state: s, out: ['Enter configuration commands, one per line. End with CNTL/Z.'] };
  }

  if (s.mode === 'priv') {
    if (ab(head, 'write', 1) || ab(head, 'copy', 2)) return { state: s, out: ['Building configuration...', '[OK]'] };
    if (ab(head, 'reload', 4)) return { state: s, out: ['% Reload is disabled in this simulation.'] };
    return { state: s, out: [BAD] };
  }

  // ------------------------------------------------------------ negation
  const negated = head === 'no';
  const c = negated ? w.slice(1) : w;
  const ctok = negated ? tok.slice(1) : tok;
  const verb = c[0] ?? '';
  if (negated && !verb) return { state: s, out: [INCOMPLETE] };

  // IOS lets you jump straight from one interface to the next, or back out to a
  // VLAN, without typing exit first. Refusing that would teach a habit the real
  // CLI does not punish, so global commands bubble up out of the sub-modes.
  if ((s.mode === 'config-if' || s.mode === 'config-vlan') && (ab(verb, 'interface', 3) || ab(verb, 'vlan', 1) || ab(verb, 'hostname', 4))) {
    s.mode = 'config';
    s.ctxPorts = [];
    s.ctxVlan = null;
  }

  // --------------------------------------------------------- global config
  if (s.mode === 'config') {
    if (ab(verb, 'hostname', 4)) {
      if (negated) {
        s.hostname = 'Switch';
        return { state: s, out: [] };
      }
      if (!ctok[1]) return { state: s, out: [INCOMPLETE] };
      s.hostname = ctok[1];
      return { state: s, out: [] };
    }

    if (ab(verb, 'vlan', 1)) {
      const list = c[1] ? parseVlanList(c[1]) : null;
      if (!list) return { state: s, out: [INCOMPLETE] };
      if (negated) {
        s.vlans = s.vlans.filter((v) => !list.includes(v.id) || v.id === 1);
        // Ports left orphaned fall back to VLAN 1, same as a real switch.
        for (const p of s.ports) if (list.includes(p.accessVlan)) p.accessVlan = 1;
        return { state: s, out: [] };
      }
      for (const id of list) {
        if (id === 1) continue;
        if (!s.vlans.some((v) => v.id === id)) s.vlans.push({ id, name: `VLAN${String(id).padStart(4, '0')}` });
      }
      if (list.length === 1) {
        s.mode = 'config-vlan';
        s.ctxVlan = list[0];
      }
      return { state: s, out: [] };
    }

    if (ab(verb, 'interface', 3)) {
      const rest = ctok.slice(1).join(' ');
      if (!rest) return { state: s, out: [INCOMPLETE] };
      const isRange = ab(c[1] ?? '', 'range', 1);
      const target = isRange ? ctok.slice(2).join(' ') : rest;

      const vlanIf = target.toLowerCase().match(/^vlan\s*(\d+)$/);
      if (vlanIf) {
        const id = Number(vlanIf[1]);
        if (!s.svis.some((v) => v.vlan === id)) s.svis.push({ vlan: id, ip: null, mask: null, shutdown: true });
        s.mode = 'config-if';
        s.ctxPorts = [`Vlan${id}`];
        return { state: s, out: [] };
      }

      const ids = expandRange(target);
      if (!ids || !ids.length) return { state: s, out: [BAD] };
      const missing = ids.filter((id) => !s.ports.some((p) => p.id === id));
      if (missing.length) return { state: s, out: [`% Invalid interface ${longPortName(missing[0])}. This switch has ${s.ports.length} ports.`] };
      s.mode = 'config-if';
      s.ctxPorts = ids;
      return { state: s, out: [] };
    }

    if (ab(verb, 'ip', 2) && ab(c[1] ?? '', 'default-gateway', 4)) {
      if (negated) {
        s.defaultGateway = null;
        return { state: s, out: [] };
      }
      if (!ctok[2] || !isIpv4(ctok[2])) return { state: s, out: [BAD] };
      s.defaultGateway = ctok[2];
      return { state: s, out: [] };
    }

    if (ab(verb, 'enable', 2) || ab(verb, 'line', 4) || ab(verb, 'banner', 3) || ab(verb, 'username', 4)) {
      return { state: s, out: ['% Accepted (not simulated).'] };
    }

    return { state: s, out: [BAD] };
  }

  // ----------------------------------------------------------- vlan config
  if (s.mode === 'config-vlan') {
    if (ab(verb, 'name', 2)) {
      const v = s.vlans.find((x) => x.id === s.ctxVlan);
      if (!v) return { state: s, out: [BAD] };
      if (negated) {
        v.name = `VLAN${String(v.id).padStart(4, '0')}`;
        return { state: s, out: [] };
      }
      if (!ctok[1]) return { state: s, out: [INCOMPLETE] };
      v.name = ctok.slice(1).join(' ');
      return { state: s, out: [] };
    }
    if (ab(verb, 'shutdown', 4)) return { state: s, out: ['% Accepted (not simulated).'] };
    return { state: s, out: [BAD] };
  }

  // ------------------------------------------------------ interface config
  if (s.mode === 'config-if') {
    const sviName = s.ctxPorts[0]?.startsWith('Vlan') ? s.ctxPorts[0] : null;

    if (sviName) {
      const svi = s.svis.find((v) => `Vlan${v.vlan}` === sviName);
      if (!svi) return { state: s, out: [BAD] };
      if (ab(verb, 'ip', 2) && ab(c[1] ?? '', 'address', 4)) {
        if (negated) {
          svi.ip = null;
          svi.mask = null;
          return { state: s, out: [] };
        }
        const ip = ctok[2];
        const mask = ctok[3];
        if (!ip || !mask) return { state: s, out: [INCOMPLETE] };
        if (!isIpv4(ip)) return { state: s, out: [BAD] };
        if (!isMask(mask)) return { state: s, out: ['% Invalid subnet mask. A mask has to be all ones then all zeros, like 255.255.255.0.'] };
        svi.ip = ip;
        svi.mask = mask;
        return { state: s, out: [] };
      }
      if (ab(verb, 'shutdown', 4)) {
        svi.shutdown = !negated;
        return { state: s, out: [] };
      }
      if (ab(verb, 'description', 4)) return { state: s, out: [] };
      return { state: s, out: [BAD] };
    }

    const targets = s.ports.filter((p) => s.ctxPorts.includes(p.id));
    if (!targets.length) return { state: s, out: [BAD] };

    if (ab(verb, 'switchport', 2)) {
      const a = c[1] ?? '';
      if (!a) {
        // bare `switchport` puts the port in layer 2 mode, which it already is
        return { state: s, out: [] };
      }

      if (ab(a, 'mode', 2)) {
        const m = c[2] ?? '';
        if (ab(m, 'access', 3)) {
          for (const p of targets) p.mode = 'access';
          return { state: s, out: [] };
        }
        if (ab(m, 'trunk', 2)) {
          for (const p of targets) p.mode = 'trunk';
          return { state: s, out: [] };
        }
        if (ab(m, 'dynamic', 3)) return { state: s, out: ['% Dynamic negotiation is not simulated. Set the mode explicitly with access or trunk.'] };
        return { state: s, out: [BAD] };
      }

      if (ab(a, 'access', 3)) {
        if (!ab(c[2] ?? '', 'vlan', 1)) return { state: s, out: [BAD] };
        if (negated) {
          for (const p of targets) p.accessVlan = 1;
          return { state: s, out: [] };
        }
        const id = Number(c[3]);
        if (!Number.isInteger(id) || id < 1 || id > 4094) return { state: s, out: [INCOMPLETE] };
        const created: number[] = [];
        if (!s.vlans.some((v) => v.id === id)) {
          // IOS creates a missing VLAN here rather than refusing, and quietly.
          s.vlans.push({ id, name: `VLAN${String(id).padStart(4, '0')}` });
          created.push(id);
        }
        for (const p of targets) {
          p.mode = 'access';
          p.accessVlan = id;
        }
        return {
          state: s,
          out: created.length ? [`% Access VLAN does not exist. Creating vlan ${id}`] : [],
        };
      }

      if (ab(a, 'voice', 3)) {
        if (negated) {
          for (const p of targets) p.voiceVlan = null;
          return { state: s, out: [] };
        }
        const id = Number(c[3]);
        if (!ab(c[2] ?? '', 'vlan', 1) || !Number.isInteger(id)) return { state: s, out: [BAD] };
        if (!s.vlans.some((v) => v.id === id)) s.vlans.push({ id, name: `VLAN${String(id).padStart(4, '0')}` });
        for (const p of targets) p.voiceVlan = id;
        return { state: s, out: [] };
      }

      if (ab(a, 'trunk', 2)) {
        const b = c[2] ?? '';
        if (ab(b, 'allowed', 3)) {
          if (!ab(c[3] ?? '', 'vlan', 1)) return { state: s, out: [BAD] };
          const mod = c[4] ?? '';
          const isAdd = ab(mod, 'add', 3);
          const isRemove = ab(mod, 'remove', 3);
          const listRaw = isAdd || isRemove ? ctok.slice(5).join('') : ctok.slice(4).join('');
          if (negated) {
            for (const p of targets) p.trunkAllowed = [];
            return { state: s, out: [] };
          }
          if (listRaw.toLowerCase() === 'all') {
            for (const p of targets) p.trunkAllowed = [];
            return { state: s, out: [] };
          }
          const list = parseVlanList(listRaw);
          if (!list) return { state: s, out: [INCOMPLETE] };
          for (const p of targets) {
            if (isAdd) p.trunkAllowed = [...new Set([...p.trunkAllowed, ...list])].sort((x, y) => x - y);
            else if (isRemove) p.trunkAllowed = p.trunkAllowed.filter((v) => !list.includes(v));
            else p.trunkAllowed = list;
          }
          return { state: s, out: [] };
        }
        if (ab(b, 'native', 3)) {
          if (!ab(c[3] ?? '', 'vlan', 1)) return { state: s, out: [BAD] };
          if (negated) {
            for (const p of targets) p.trunkNative = 1;
            return { state: s, out: [] };
          }
          const id = Number(c[4]);
          if (!Number.isInteger(id) || id < 1 || id > 4094) return { state: s, out: [INCOMPLETE] };
          for (const p of targets) p.trunkNative = id;
          return { state: s, out: [] };
        }
        if (ab(b, 'encapsulation', 3)) return { state: s, out: ['% Accepted. This platform only supports 802.1q.'] };
        return { state: s, out: [BAD] };
      }

      if (ab(a, 'port-security', 4)) {
        const b = c[2] ?? '';
        if (!b) {
          for (const p of targets) p.portSecurity = !negated;
          return { state: s, out: [] };
        }
        if (ab(b, 'maximum', 3)) {
          const n = Number(c[3]);
          if (!Number.isInteger(n) || n < 1) return { state: s, out: [INCOMPLETE] };
          for (const p of targets) p.maxMac = n;
          return { state: s, out: [] };
        }
        if (ab(b, 'violation', 3) || ab(b, 'mac-address', 3)) return { state: s, out: ['% Accepted (not simulated).'] };
        return { state: s, out: [BAD] };
      }

      return { state: s, out: [BAD] };
    }

    if (ab(verb, 'shutdown', 4)) {
      for (const p of targets) {
        p.shutdown = !negated;
        if (!negated) p.errDisabled = false;
        // `no shutdown` is also how you bring a port back from err-disable.
        if (negated) p.errDisabled = false;
      }
      return { state: s, out: [] };
    }

    if (ab(verb, 'duplex', 3)) {
      const v = (c[1] ?? '') as Duplex;
      if (negated) {
        for (const p of targets) p.duplex = 'auto';
        return { state: s, out: [] };
      }
      if (!['auto', 'half', 'full'].includes(v)) return { state: s, out: [BAD] };
      for (const p of targets) p.duplex = v;
      return { state: s, out: [] };
    }

    if (ab(verb, 'speed', 2)) {
      const v = (c[1] ?? '') as Speed;
      if (negated) {
        for (const p of targets) p.speed = 'auto';
        return { state: s, out: [] };
      }
      if (!['auto', '10', '100', '1000'].includes(v)) return { state: s, out: [BAD] };
      for (const p of targets) p.speed = v;
      return { state: s, out: [] };
    }

    if (ab(verb, 'description', 4)) {
      if (negated) {
        for (const p of targets) p.description = '';
        return { state: s, out: [] };
      }
      const text = ctok.slice(1).join(' ');
      if (!text) return { state: s, out: [INCOMPLETE] };
      for (const p of targets) p.description = text;
      return { state: s, out: [] };
    }

    if (ab(verb, 'spanning-tree', 4)) return { state: s, out: ['% Accepted (not simulated).'] };

    return { state: s, out: [BAD] };
  }

  return { state: s, out: [BAD] };
}
