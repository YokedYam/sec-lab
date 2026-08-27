import type { ReactElement } from 'react';

// Flat device glyphs for the light exam-chrome diagrams. Deliberately plain:
// the real simulation draws small, unstyled clip art, and matching that is the
// point of these drills.

export type ExamIcon =
  | 'switch'
  | 'router'
  | 'firewall'
  | 'workstation'
  | 'laptop'
  | 'printer'
  | 'server'
  | 'phone'
  | 'wap'
  | 'extender'
  | 'dns'
  | 'internet';

export const EXAM_ICON: Record<ExamIcon, ReactElement> = {
  switch: (
    <svg viewBox="0 0 48 22" width="42" height="19">
      <rect x="2" y="4" width="44" height="14" rx="2" fill="#584d4f" stroke="#423839" strokeWidth="1.1" />
      <g fill="#f19daa">
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={6 + i * 4.6} y={7} width="3" height="3" rx="0.5" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={`b${i}`} x={6 + i * 4.6} y={12} width="3" height="3" rx="0.5" />
        ))}
      </g>
    </svg>
  ),
  router: (
    <svg viewBox="0 0 48 30" width="40" height="25">
      <ellipse cx="24" cy="9" rx="19" ry="5" fill="#726466" />
      <path d="M5 9v10c0 2.8 8.5 5 19 5s19-2.2 19-5V9" fill="#584d4f" />
      <ellipse cx="24" cy="9" rx="19" ry="5" fill="none" stroke="#423839" strokeWidth="1.1" />
      <path d="M15 9l-4-3m4 3l4-3M33 9l4 3m-4-3l-4 3" stroke="#ece6e7" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  ),
  firewall: (
    <svg viewBox="0 0 34 30" width="30" height="26">
      <g fill="#c9573f" stroke="#8f3b2a" strokeWidth="0.8">
        <rect x="2" y="3" width="30" height="6" rx="1" />
        <rect x="2" y="11" width="14" height="6" rx="1" />
        <rect x="18" y="11" width="14" height="6" rx="1" />
        <rect x="2" y="19" width="30" height="6" rx="1" />
      </g>
    </svg>
  ),
  workstation: (
    <svg viewBox="0 0 40 44" width="26" height="29">
      <rect x="8" y="2" width="24" height="36" rx="2.5" fill="#615355" stroke="#423839" strokeWidth="1.2" />
      <rect x="12" y="7" width="16" height="9" rx="1" fill="#f19daa" />
      <circle cx="15" cy="21" r="1.4" fill="#ded9da" />
      <circle cx="20" cy="21" r="1.4" fill="#ded9da" />
      <rect x="12" y="26" width="16" height="2" rx="1" fill="#918385" />
      <rect x="12" y="30" width="16" height="2" rx="1" fill="#918385" />
    </svg>
  ),
  laptop: (
    <svg viewBox="0 0 40 28" width="30" height="21">
      <rect x="7" y="3" width="26" height="16" rx="1.5" fill="#615355" stroke="#423839" strokeWidth="1" />
      <rect x="9" y="5" width="22" height="12" fill="#f19daa" />
      <path d="M3 21h34l-2 4H5z" fill="#726466" stroke="#423839" strokeWidth="0.8" />
    </svg>
  ),
  printer: (
    <svg viewBox="0 0 40 30" width="30" height="23">
      <rect x="10" y="2" width="20" height="8" fill="#ded9da" stroke="#9d9294" strokeWidth="0.8" />
      <rect x="4" y="10" width="32" height="12" rx="1.5" fill="#615355" stroke="#423839" strokeWidth="1" />
      <rect x="10" y="20" width="20" height="8" fill="#f8f6f7" stroke="#9d9294" strokeWidth="0.8" />
      <circle cx="31" cy="14" r="1.6" fill="#7fd48f" />
    </svg>
  ),
  server: (
    <svg viewBox="0 0 30 40" width="22" height="29">
      <rect x="3" y="2" width="24" height="36" rx="2" fill="#8a4a4a" stroke="#5f3232" strokeWidth="1" />
      <g fill="#f0d5d5">
        <rect x="7" y="6" width="16" height="3" rx="1" />
        <rect x="7" y="12" width="16" height="3" rx="1" />
        <rect x="7" y="18" width="16" height="3" rx="1" />
        <rect x="7" y="24" width="16" height="3" rx="1" />
      </g>
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 34 28" width="26" height="21">
      <path d="M3 12h28v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#615355" stroke="#423839" strokeWidth="1" />
      <rect x="8" y="3" width="18" height="8" rx="1.5" fill="#f19daa" stroke="#423839" strokeWidth="0.8" />
      <rect x="7" y="15" width="9" height="6" rx="1" fill="#ded9da" />
    </svg>
  ),
  wap: (
    <svg viewBox="0 0 40 30" width="32" height="24">
      <ellipse cx="20" cy="22" rx="15" ry="4.5" fill="#584d4f" stroke="#423839" strokeWidth="1" />
      <rect x="5" y="17" width="30" height="5" fill="#584d4f" />
      <g fill="none" stroke="#da2742" strokeWidth="1.6" strokeLinecap="round">
        <path d="M13 12a10 10 0 0 1 14 0" />
        <path d="M16 8a15 15 0 0 1 8 0" />
      </g>
      <circle cx="20" cy="15" r="1.6" fill="#da2742" />
    </svg>
  ),
  extender: (
    <svg viewBox="0 0 30 34" width="24" height="27">
      <rect x="8" y="12" width="14" height="20" rx="2" fill="#726466" stroke="#423839" strokeWidth="1" />
      <rect x="11" y="26" width="8" height="3" rx="1" fill="#f19daa" />
      <g fill="none" stroke="#908385" strokeWidth="1.5" strokeLinecap="round">
        <path d="M11 9a7 7 0 0 1 8 0" />
        <path d="M13 5.5a11 11 0 0 1 4 0" />
      </g>
    </svg>
  ),
  dns: (
    <svg viewBox="0 0 34 34" width="28" height="28">
      <circle cx="17" cy="17" r="15" fill="#da2742" stroke="#a91c31" strokeWidth="1.2" />
      <g fill="none" stroke="#f4f0f1" strokeWidth="1.2">
        <ellipse cx="17" cy="17" rx="6.5" ry="15" />
        <path d="M2.4 12.5h29.2M2.4 21.5h29.2" />
      </g>
      <text x="17" y="20.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">
        DNS
      </text>
    </svg>
  ),
  internet: (
    <svg viewBox="0 0 44 26" width="36" height="21">
      <path
        d="M11 21a7 7 0 0 1 0-14 9 9 0 0 1 17-2 6 6 0 0 1 6 6 5 5 0 0 1-1 10z"
        fill="#f8f6f7"
        stroke="#bda8ab"
        strokeWidth="1.2"
      />
    </svg>
  ),
};
