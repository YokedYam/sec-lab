# Sec+ Lab: agent handoff (read this first)

You are continuing work on a free, browser-based **CompTIA Security+ (SY0-701)** study tool.
It was forked from the Net+ Visual Lab, stripped of everything networking-specific, and rebuilt
around what the Security+ exam actually does to people. Read this whole file before writing code.

## Run / build / test / deploy

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest, must stay green (37 tests as of v0.1.0)
npm run build      # tsc (strict, noUnusedLocals) + vite build, this is the gate
npm run deploy     # builds + ships dist/ to Azure Static Web Apps (needs `az login`)
```

- TypeScript is strict: no unused locals or imports, no implicit any.
- Pushing to GitHub does **not** deploy. The live site updates only via `npm run deploy`.

## Hard rules (do not break these)

1. **Human voice.** UI copy, explanations, PBQ wording: write like a smart friend explaining over
   coffee. Contractions. Short, varied sentences. Plain words over jargon. No "delve", no "it is
   important to note", no performative-casual tics.
2. **No em dashes anywhere.** Not in copy, not in comments. `content.test.ts` scans every content
   file and fails the build. Do not substitute `--` either; restructure the sentence.
3. **De-personalize.** This is a public site. No names, jobs, schools, games, or homelabs in the
   content. Keep examples generic: a company, a contractor, a file server.
4. **Accuracy first.** Foundational security concepts are safe from memory. Anything with a
   number attached (ports, key sizes, objective numbers, exam weights, domain percentages) must be
   right. Never invent one. If a tool, portal, or exam version may have changed, check.
5. **Verify in a browser before claiming done.** Playwright catches the layout and contrast
   problems typecheck cannot. Several real bugs in v0.1.0 were only visible in a screenshot.

## Architecture

React 19 + TypeScript + Vite, hand-rolled SVG, no backend except one Azure Function
(`/api/generate`) behind the optional "explain this" and "generate a similar question" buttons.
Those are strictly user-triggered.

Seven sections in `src/App.tsx`, routed off the URL hash so every screen is linkable
(`#drills/confusion`, `#pbq/pbq-ir-order`): **Start**, **Drills**, **Quiz**, **Flashcards**,
**Match**, **PBQs**, **Exam Sim**.

### Content is data, not components

Adding a question, a confusion pair, or a control should never require touching a component.

- `src/study.ts` is the spine. Domains and weights, the `EXAM` block (question count, minutes,
  pass ratio), risk math helpers, and the `TopicId` union every question is tagged with.
- `src/topics.ts` has one card per topic: the one-line definition and `trap`, the specific thing
  the exam is fishing for. This is what pops up when someone misses a question.
- `src/lectureResources.ts` holds all 120 Professor Messer SY0-701 videos with real slugs and
  real objective numbers, scraped from his own course index rather than guessed. `TOPIC_LECTURES`
  maps each topic to its videos. A test fails the build if a topic points at a video that does
  not exist.
- `src/confusionData.ts`, `src/controlsData.ts`, `src/protocolDrillData.ts` back the four drills.
- `src/quizData.ts`, `src/examData.ts`, `src/flashcardData.ts`, `src/matchData.ts`,
  `src/pbqData.ts` back everything else.

### The drills

- `ConfusionDrill.tsx`: one scenario cue, pick which confusable term it points at. Mixed mode
  pulls from every set so you cannot coast on knowing which pair is on screen.
- `ControlGridDrill.tsx`: both axes on every control, no partial credit.
- `ProtocolDrill.tsx`: type the secure protocol and its port, graded against an `accept` list.
- `RiskDrill.tsx`: SLE, ARO, ALE generated from random numbers each round.

### What came over from the Net+ lab

`TopologyBoard.tsx` and its scenarios, `FirewallAclDrill`, `FirewallRuleBuilderDrill`, `icons.tsx`.
Device placement into security zones is a real Security+ PBQ (objective 3.2), so that engine
earned its keep. Everything else network-specific was deleted: the canvas, packet flights, the
OSI tower, subnetting, cabling, switch consoles, guided missions.

## Theming

One `:root` block at the top of `src/styles.css`. The accent ramp is anchored on `#c7102e`,
sampled from an official CompTIA PDF. Change a token there and it changes everywhere.

Green (`#34d399`), amber (`#fbbf24`) and coral (`#f87171`) are deliberately **not** tokens. They
mean correct, warning and wrong, and must not drift when the theme changes. Brand red is for
chrome and accents; it should never appear as feedback inside a question card, or people cannot
tell "brand" from "you got it wrong" at a glance.

## Adding content

- **A confusion pair** goes in `CONFUSION_SETS`. Every term must be the correct answer to at
  least one cue, or the drill teaches elimination instead of the concept. A test enforces this.
  Write the `tell` first: if you cannot say the separating sentence in one line, the pair is not
  ready.
- **A quiz or exam question** needs a real `domain` and a real `topic` from `TopicId`, so the
  lecture fallback works. Vary which index holds the correct answer; a test fails the build if
  one slot holds more than half the bank.
- **A PBQ** goes in `PBQS` matching one of the five kinds. Set `topics` to real topic ids.

## What is left to build

The v0.1.0 banks are seeds sized to prove the format, not to study from. In rough priority order:

1. **Fill the exam bank.** `examData.ts` has 12 questions against a target of 300, weighted to the
   real domain split: 1.0 at 12%, 2.0 at 22%, 3.0 at 18%, 4.0 at 28%, 5.0 at 20%. Until this
   lands, the Exam Sim clamps a session to the bank size and says so.
2. **Fill the quiz banks.** 26 questions today. Aim for 150 or more across easy and medium.
3. **Extend the confusion pairs** from 16 sets to around 40. Candidates not yet built: SPF vs
   DKIM vs DMARC, full vs incremental vs differential, hot vs warm vs cold, qualitative vs
   quantitative, data owner vs custodian vs controller vs processor, tabletop vs simulation vs
   failover, worm vs virus vs trojan, vulnerability scan vs pen test, containment vs eradication.
4. **More PBQs**, especially a log triage screen. Reading a log excerpt and naming what happened
   is a real SY0-701 format and nothing here covers it yet.
5. **More flashcards and match sets** across all five domains.

## Definition of done

`npm run build` clean, `npm test` green, no em dashes, human voice, de-personalized, and a
browser screenshot that confirms the screen looks right. Then `npm run deploy`, only when asked.
