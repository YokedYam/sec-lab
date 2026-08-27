import { Fragment, useMemo } from 'react';
import { ACRONYMS, acronymByTerm } from '../acronymData';
import type { AcronymDef } from '../acronymData';

// Acronym help, inline.
//
// The Net+ version listed every acronym in a strip under the question, which
// meant reading the question, then reading a glossary, then going back. Here
// the acronym is marked up where it appears, and hovering it gives you the
// expansion and a one-line definition without leaving the sentence.
//
// Only the FIRST occurrence in a block gets marked. Underlining the same term
// six times turns the question into a minefield of dotted lines.

// Longest first, so SMTPS wins over SMTP and CSRF over CSR.
const TERMS = [...ACRONYMS]
  .flatMap((a) => [a.term, ...(a.aliases ?? [])].map((t) => ({ token: t, def: a })))
  .sort((a, b) => b.token.length - a.token.length);

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// One alternation, matched case-sensitively so "IT" in "it" or "AV" in "have"
// can never match. Acronyms are written in caps in the content, so this is safe
// and it kills a whole class of false positives.
const PATTERN = new RegExp(
  `(?<![A-Za-z0-9])(${TERMS.map((t) => escapeRe(t.token)).join('|')})(?![A-Za-z0-9])`,
  'g'
);

interface Piece {
  text: string;
  def?: AcronymDef;
}

/** Split text into plain and acronym pieces, marking first occurrences only. */
export function markAcronyms(text: string, alreadySeen?: Set<string>): Piece[] {
  const seen = alreadySeen ?? new Set<string>();
  const out: Piece[] = [];
  let last = 0;
  PATTERN.lastIndex = 0;

  for (let m = PATTERN.exec(text); m !== null; m = PATTERN.exec(text)) {
    const token = m[1];
    const def = acronymByTerm.get(token.toUpperCase()) ?? TERMS.find((t) => t.token === token)?.def;
    if (!def || seen.has(def.term)) continue;
    seen.add(def.term);
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: token, def });
    last = m.index + token.length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/**
 * Renders text with the first mention of each acronym wrapped in a hover
 * tooltip. `seen` lets a caller share state across several blocks so the
 * question and its choices do not each re-mark the same term.
 */
export function AcronymText({ children, seen }: { children: string; seen?: Set<string> }) {
  const pieces = useMemo(() => markAcronyms(children, seen), [children, seen]);

  return (
    <>
      {pieces.map((p, i) =>
        p.def ? (
          <span className="acro" key={i} tabIndex={0}>
            <abbr title={`${p.def.full}. ${p.def.short}`}>{p.text}</abbr>
            <span className="acro-pop" role="tooltip">
              <strong>{p.def.full}</strong>
              <span>{p.def.short}</span>
            </span>
          </span>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        )
      )}
    </>
  );
}

/** A fresh tracker for one question, so each question re-marks from scratch. */
export const newSeen = () => new Set<string>();
