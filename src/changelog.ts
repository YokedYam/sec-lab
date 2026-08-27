/**
 * changelog.ts - version history for the "What's new" drawer.
 *
 * Single source of truth for the app's version and release notes, mirroring
 * the same pattern used on johnnynguyen.cloud. Bump CURRENT_VERSION and
 * prepend a new entry to `changelog` whenever a meaningful set of changes
 * ships. The What's New drawer and the version pill in the top bar both read
 * from here.
 *
 * Keep entries newest-first and keep each change line short and plain. Tag
 * every change so the drawer can group it:
 *   "added"   - new feature or surface
 *   "changed" - behavior or content change
 *   "fixed"   - bug fix
 *   "infra"   - hosting / deploy / pipeline work
 */

export type ChangeType = 'added' | 'changed' | 'removed' | 'fixed' | 'infra';

export interface Change {
  type: ChangeType;
  text: string;
}

export interface Release {
  /** Semantic version, e.g. "0.5.1". */
  version: string;
  /** Channel label shown next to the version, e.g. "Beta". */
  label?: string;
  /** ISO date the release shipped. */
  date: string;
  /** One-line headline for the release. */
  title: string;
  changes: Change[];
}

/** What the version pill renders, e.g. "v0.5.1 Beta". */
export const CURRENT_VERSION = {
  version: '0.1.0',
  label: 'Beta',
  display: 'v0.1.0 Beta',
} as const;

export const CHANGE_LABELS: Record<ChangeType, string> = {
  added: 'Added',
  changed: 'Changed',
  removed: 'Removed',
  fixed: 'Fixed',
  infra: 'Infra',
};

export const changelog: Release[] = [
  {
    version: '0.1.0',
    label: 'Beta',
    date: '2026-08-27',
    title: 'Sec+ Lab, forked from the Net+ Visual Lab and rebuilt for SY0-701',
    changes: [
      {
        type: 'added',
        text: 'Confusion Pairs: the drill nothing else does. Security+ picks its wrong answers from a short list of neighbours (NAC or DLP, RTO or RPO, spraying or stuffing), so this shows one scenario cue at a time and asks which term it points at. Mixed mode hides which pair you are even looking at, which is how the real exam works.',
      },
      {
        type: 'added',
        text: 'The Control Grid: objective 1.1 as a two-axis drill. You place both the category and the function on every control, because knowing one and guessing the other is how people lose these questions.',
      },
      {
        type: 'added',
        text: 'Secure Protocol Swaps: the Security+ version of a port drill. You type the replacement protocol and its port from memory, no options to recognize. Telnet 23 to SSH 22, LDAP 389 to LDAPS 636, and the ones where the port does not change at all.',
      },
      {
        type: 'added',
        text: 'Risk Math: SLE, ARO and ALE with numbers generated fresh every round, so there is nothing to memorize past the formulas. The ARO inversion, where once every four years is 0.25 and not 4, comes up on purpose.',
      },
      {
        type: 'added',
        text: 'Topic cards on every miss. Get something wrong and you get the one-line definition, the specific trap the exam is fishing for, and a direct link into the Professor Messer lecture for that objective.',
      },
      {
        type: 'changed',
        text: 'New look: black, red and white, matching CompTIA\'s own brand. The accent red is sampled from an official CompTIA document rather than eyeballed. The whole palette now runs through CSS custom properties, so the theme is tunable from one block instead of 1,116 scattered hex values.',
      },
      {
        type: 'changed',
        text: 'PBQs rebuilt for what Security+ actually asks: name the attack from the evidence, sort controls by function, order the incident response and the order of volatility, type the secure protocol from memory, and explain least privilege to a manager who does not want to hear it.',
      },
      {
        type: 'removed',
        text: 'The network simulator is gone: the canvas, packet flights, the OSI tower, subnetting, cabling and the switch consoles. All of it was Net+ material. The topology engine stayed, because device placement in security zones is a real Security+ PBQ.',
      },
      {
        type: 'infra',
        text: 'Lecture links are scraped from Professor Messer\'s own SY0-701 course index rather than guessed, so all 120 videos carry a real slug and a real objective number. A test fails the build if any topic points at a video that does not exist.',
      },
    ],
  },
];
