# Sec+ Lab

A free, browser-based CompTIA Security+ (SY0-701) study tool. No account, no backend, nothing
stored on a server. Everything grades in the browser.

**Live:** not deployed yet
**Built on:** the engine from [net-lab](https://github.com/YokedYam/net-lab), rebuilt for Security+

## Why this exists

Security+ rarely asks "what is X". It asks you to pick X over a neighbour that sounds nearly
identical, under a clock. NAC or DLP. RTO or RPO. Spraying or stuffing. So this is not a
textbook with a quiz stapled on. It is drills built around the specific ways the exam tries to
catch you.

## What is in it

**Drills.** The four things you either know cold or you do not.

- **Confusion Pairs.** One scenario cue at a time, and you pick which of the confusable terms it
  points at. Mixed mode hides which pair you are even looking at, which is how the real exam
  works. Every set carries a "tell": the one sentence that separates the terms.
- **The Control Grid.** Objective 1.1, four categories crossed with six functions. You place both
  axes on every control, because learning one and guessing the other is how people lose these.
- **Secure Protocol Swaps.** Type the replacement protocol and its port from memory. No options
  to recognize. Telnet 23 to SSH 22, LDAP 389 to LDAPS 636, and the ones where the port does not
  change at all.
- **Risk Math.** SLE, ARO and ALE with numbers generated fresh each round, so there is nothing to
  memorize past the formulas.

**Practice Quiz** (easy definitions, medium scenarios), **Flashcards**, **Match**, a
**PBQ** section grouped by what you actually do in each one, and a timed **Exam Sim** scored by
domain.

Miss anything anywhere and you get a topic card: the one-line definition, the specific trap the
exam is fishing for, and a direct link into Professor Messer's lecture for that objective.

## Run it

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest, must stay green
npm run build      # tsc strict + vite, this is the gate
npm run deploy     # ships dist/ to Azure Static Web Apps (needs `az login`)
```

Pushing to GitHub does not deploy. The live site only updates via `npm run deploy`.

## How it is put together

React 19 + TypeScript + Vite, hand-rolled SVG, no backend except one Azure Function for the
optional "explain this" and "generate a similar question" buttons. Those are strictly
user-triggered; nothing calls the model on its own.

### Content lives in data files, not components

| File | Holds |
| --- | --- |
| `src/study.ts` | Domains and weights, the `EXAM` block, risk math, topic ids |
| `src/topics.ts` | One card per topic: definition, the trap, objective number |
| `src/lectureResources.ts` | All 120 Professor Messer SY0-701 videos, scraped from his course index |
| `src/confusionData.ts` | Confusion Pairs sets, terms, cues, tells |
| `src/controlsData.ts` | The 1.1 control grid and its examples |
| `src/protocolDrillData.ts` | Insecure to secure protocol pairs, plus standalone ports |
| `src/quizData.ts` | Easy and medium practice banks |
| `src/examData.ts` | The exam simulation bank |
| `src/flashcardData.ts`, `src/matchData.ts`, `src/pbqData.ts` | The rest |

Adding content means editing a data file. You should almost never need to touch a component to
add a question, a pair, or a control.

### Theming

The whole palette is CSS custom properties in one `:root` block at the top of `src/styles.css`.
The accent ramp is anchored on `#c7102e`, sampled from an official CompTIA PDF rather than
eyeballed. Green, amber and coral are deliberately **not** tokens: they carry fixed meaning
(correct, warning, wrong) and must not drift when the theme changes.

### Switching to SY0-801

When the new objectives land: update the `EXAM` block and `DOMAINS` in `src/study.ts`, re-scrape
Messer's new course index into `src/lectureResources.ts`, and retag questions. The components do
not hardcode a version, a question count, or a video URL.

## House rules

1. **Human voice.** Write like a smart friend explaining over coffee. Contractions. Short, varied
   sentences. Plain words over jargon.
2. **No em dashes. Anywhere.** A test scans every content file and fails the build.
3. **De-personalized.** This is a public site. No names, jobs, schools, or homelabs in the
   content. Keep examples generic.
4. **Accuracy first.** Ground every security fact in reality. Foundational concepts are safe from
   memory; anything version-specific or evolving needs checking. Never invent a port number, a key
   size, or an objective number.
5. **Verify in a browser before calling it done.** Playwright catches the layout problems that
   typecheck cannot.

## Definition of done

`npm run build` clean, `npm test` green, no em dashes, human voice, de-personalized, and a
screenshot that confirms the screen actually looks right. `npm run deploy` only when asked.
