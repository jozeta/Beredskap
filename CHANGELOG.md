# Changelog

All notable changes to Beredskap are listed here, newest first.

Changes are grouped by app version (shown in Settings, set in `js/core/namespace.js`) from 0.2.0 on; earlier entries are grouped by date and were reconstructed from the commit history. There are no tagged releases yet.

## Unreleased

## 0.5.3 (2026-11-12)

- Add a `VERSION` file (read by the version test, which now checks it equals `BK.version` and the newest CHANGELOG heading); the README shows the version, a "What's new" section and the screenshots in a captioned grid. No change to the app's behaviour

## 0.5.2 (2026-11-08)

- When a played interrupt reopens the decision, the audience screen now shows the question and its options under the interrupt, in smaller type, so the room can decide again without leaving the slide

## 0.5.1 (2026-11-08)

- Discussion decisions: clicking the option the room chose records it at once and opens the challenge/interrupt pop-up (no separate *Save decision* click needed; notes can still be saved after). Saving notes later, or reopening the presenter, no longer brings the pop-up back; picking a different option, or deciding again after an interrupt reopened the decision, does

## 0.5.0 (2026-11-05)

- New flow for challenges and interrupts: when the room's choice is recorded, a pop-up offers up to three challenges and three interrupts written for that exact choice, or “Don't add anything”. The one picked becomes the next slide, stamped onto the audience screen with a rubber-stamp animation (reduced motion: no animation). The always-available panels are gone
- Every option now has three interrupts that fit it (2 new per option; 4,796 interrupts in all)
- Setup option “Offer challenges and interrupts after each choice” (on by default)

## 0.4.0 (2026-11-04)

- Interrupts: the facilitator can twist the exercise at any time. Every decision point in all 61 scenarios has two interrupts (1,316 in total, 3,948 outcomes), one triggered by the room choosing a key option and one by it not choosing it, each with 2–3 outcomes. The chosen outcome is shown to the room, stays in play for the rest of the exercise (“Still in play” under later decisions), and can reopen the decision and move the pressure meters. Listed in the debrief and reports
- b20: the minister's line at question time now holds on every path through the story
- Challenges: the card shows the room's current choice and asks whether they stand by it; “Room changes to …” records a new choice in one click (branching: takes the new path), and the debrief shows the change (A → C)

## 0.3.0 (2026-11-04)

- Challenge cards are now written for each option: every option of every decision point in all 61 scenarios has three challenges that make that choice harder to keep (5,220 in English and Swedish). After the room chooses, the presenter lists the three for that choice and the facilitator picks one. Replaces the generic, randomly drawn deck
- The validator requires three bilingual challenges (`pushback`) per option

## 0.2.1 (2026-11-04)

- Fix: moving into another stage (or, in branching runs, another page) always starts that stage's countdown fresh and stopped; before, a countdown that was still running or already past zero carried over
- Fix: a challenge card leaves the stage when you move on, and the presenter's "Next" preview no longer shows it; a "Hide card" bar under the stage preview shows whenever a card covers the room's slide

## 0.2.0 (2026-11-04)

- Settings shows the app version (also written into every export); a test keeps it in step with this changelog
- Challenge cards at every decision point: once the room has chosen, the facilitator can play a card built from that choice (the decision owner doubts it, the case for the rejected option, it went wrong, tomorrow's headline, a role nobody asked) and record whether the room stood firm or changed its mind. Shown in the debrief and reports
- Decision deadline (setting, off by default): when a stage's countdown runs out with no decision, the decision owner chooses alone and later stages react to it; in branching runs each choice gets a three-minute countdown and the story chooses. The room can overrule or undo it; the debrief lists every decision the clock made
- Library sector filter: scenarios written for the chosen sector come first, then those that fit any sector, and setup starts with that sector chosen
- s40 is now called "Benefits Day" in English, so it is not confused with "Payday at Risk"; s40 and s41 summaries no longer show "…" in the library where a number was
- Nine new scenarios for three new sectors. Insurance: s36 "The Storm and the Broker Portal", s37 "The Model That Said No", b18 "Insured by Us, Hit by Them". News media: s38 "Protect the Source", s39 "Election Night", b19 "Published at 05:58". Government agency: s40 "Benefits Day", s41 "The Fake Evacuation", b20 "Protected Identities"
- Scenario engagement pass: every discussion scenario now has Reconsider moments and consequences, where earlier decisions change later stages; weak "straw-man" options were rewritten so every option is defensible; every branching scenario gained a reversal choice that lets the room undo an earlier decision under pressure
- Money follows the language in every scenario: kronor in Swedish, euros in English (fixed exercise rate, 11 kr = €1), whatever the jurisdiction, in text and in figure tiles. Amounts are rolled in kronor and converted when shown, so switching language live shows the same amount. Fixes s34's payroll, which showed as a few kronor
- Reconsider: a stage can put an earlier decision back in front of the room under new pressure ("Do you stand by it, or reverse it?"); the presenter records keep / reverse / undecided with a reason, and the debrief, report and Markdown list every reconsidered decision
- Decision and choice options are shown in a seeded order, re-lettered A–D, so the strongest answer is no longer always the first and longest one
- Add ESLint (`eslint.config.js`) with rules blocking unsafe DOM sinks, dynamic code and string timers; CI runs it
- Add `tests/test.sh`: one command for the source scan and the headless test suite, used by CI
- Remove unused variables found by the linter

## 2026-11-02

- Add CI workflow, Dependabot config, security policy

## 2026-11-01

- Ignore macOS, Claude Code and secret files
- Add CLAUDE.md with project guidance for Claude Code

## 2026-10-23

- Content pass: fuller stories in all 35 exercises, epilogue endings, day-part fixes
- Briefing shows objective teasers; clear objectives and lessons learned for the facilitator
- Stage click starts the discussion countdown before leaving the slide
- Fix chart labels and hero art overlapping text; layout test checks collisions
- Forward keys start the discussion countdown before leaving the slide
- Polished message artefacts: chat window, phone, call screen, mail window, post
- 17 new exercises; history actions as icons with tooltips
- Improvement plan: tracked actions in the debrief and across sessions
- Pressure meters and a complication deck
- Add the custom exercise builder
- Debrief route map: decision tooltips and more vertical spread
- Add a Help menu item and an in-app guide
- Fix bugs found in a full-app audit
- Give the stage window its own presence id
- Add MIT licence, .gitignore, README with screenshots, and prepare for GitHub
- Stop tracking the internal design documents
- README: point the clone command at the published repository
- README: link the hosted app on GitHub Pages

## 2026-10-22

- Phase 7: hardening — complete tests.html, accessibility pass, confidentiality sweep, README
- Design: branching exercises, 15 new exercises, overflow fix, UI polish
- Part 1: stage layout sweep and overflow fixes
- Part 2 (engine): branching gamebook format, route map, presenter/wizard/library/editor/debrief support, first exercise b01
- Part 2 (content): nine more branching exercises b02–b10, README and design notes
- Part 3: five new discussion exercises s21–s25
- Part 4: calm, editorial UI polish

## 2026-10-21

- Phase 1: foundation — namespace, store, RNG, i18n, themes, safe DOM, router, dashboard/library/wizard/settings
- Phase 2: engine — entity graph, pools, environments, resolver, generator, validator, pacing, slide compiler, scenario s01
- Phase 3: stage + presenter — scaled 16:9 stage, all slide types, audience projection, synced presenter, keyboard/clicker, timers, inject release, autosave and recovery
- Phase 4: graphics — full icon set, 20 emblems, seeded title artwork, SVG charts, dependency and blast-radius diagrams, artefact mock-ups
- Phase 5: facilitation & debrief — decision log, observations, objectives, scorecard, debrief view, exports/import, print, editor
- Phase 6 (batch 1): scenarios s02–s10, authoring helpers, library-wide scenario tests
- Phase 6 (batch 2): scenarios 11–20
