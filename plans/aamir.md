# Aamir: Planning & testing

> Part of [PLAN.md](../PLAN.md). Read the whole overview. You're the person who knows whether we're on track.
> **No coding needed.** You work in Chrome, the ElevenLabs dashboard (alongside Amin), a shared Doc and GitHub Issues. To run the app, ask Shayan to help you once with `npm install` and `npm run dev`.

## Start here
- **Read first:** `TEAM_RULES.md` and `PLAN.md` (especially the PR table in §4), then this file.
- **Your PRs** (both docs only, made in GitHub's web editor):
  - #7 `aamir/test-checklist`: `docs/test-checklist.md`
  - #8 `aamir/backlog`: `docs/backlog.md`
- **How to open them:** in GitHub, click **Add file → Create new file**, type the path (such as `docs/test-checklist.md`) and write the content. When you commit, pick **Create a new branch for this commit and start a pull request**, and name the branch as above. `main` is protected, so committing straight to it won't work.
- **Bugs** go in GitHub Issues, not PRs. Assign each to its owner.

## Your role
- **Run the plan.** Lead the kickoff, keep time and call the checkpoints.
- **Baseline test:** record exactly how the app behaves *before* Lovable is removed, so we can prove nothing broke.
- **Regression testing:** write the checklist and run it at each checkpoint. File bugs.
- **Voices and prompts:** pick the ElevenLabs voices and review the characters' prompts and scoring wording.
- **The Later backlog:** shape what we add next, including the Fallacy Spotter idea.

## Tasks

### 0:00–0:20: Kickoff
- [ ] Walk the team through [PLAN.md](../PLAN.md): the goal, the rules and the timeline.
- [ ] Confirm everyone has repo access and the ElevenLabs keys.
- [ ] **Keep time for the whole build:** call the 0:50, 1:50 and 2:30 checkpoints.

### 0:00–0:50: Baseline test of the current app (on `main`, before any changes)
Run it in Chrome **in demo mode.** Live voice won't work locally today, because it needs a Lovable key. Record the results in a shared Doc, with screenshots:

- [ ] `/`: title screen, and **Press start** goes to the map.
- [ ] `/map`: all 6 pins are reachable by keyboard and click, the camera follows, and `/topics` redirects to `/map`.
- [ ] `/learn/newtons-laws`: 5 stages with animations, wrong answers show a hint, and correct answers unlock the next stage, then **Meet Pip**.
- [ ] `/learn/photosynthesis` (and one other topic): 3 stages.
- [ ] `/teach/newtons-laws`: **Play next demo line** steps through the script, typed replies get answers, and pause, timer and **Finish** work.
- [ ] `/report`: attempt 1 shows **48%**, plus categories, lists and the concept map.
- [ ] `/review`, then rematch, then attempt 2 report **91%**, then `/progress` shows the comparison.
- [ ] Phone width (Chrome DevTools, 390 px): no sideways scrolling on any page.
- [ ] Note anything that's already broken, so it isn't blamed on the migration.

### 0:20–0:50: Voices (with Amin)
- [ ] In the ElevenLabs voice library, pick a voice for each character that matches `characters.ts`:
  - **Pip:** warm, playful, bouncy
  - **Bram:** gruff dwarf tinkerer
  - **Sylva:** soft, poetic druid
  - **Orion:** grand, theatrical astrologer

### 0:50–1:50: Checklist and prompt review
- [ ] Write `docs/test-checklist.md` (GitHub's web editor is fine). It's the baseline list plus these:
  - Voice call with **each** of the 4 characters, in their own voice.
  - Attempt 1 greeting vs attempt 2 rematch greeting.
  - The live transcript appears in the encounter.
  - Mic permission is blocked (a clear error shows), then allowed (it works).
  - Mute and unmute work, and the mic level bar moves.
  - Ending the call works.
  - **Finish** after a voice call shows a real report, not the sample.
  - **Finish** after a typed-only session shows the sample report with its note.
  - The app runs with no `.env.local` (demo mode).
  - No "Lovable" text is visible anywhere in the app.
- [ ] In the ElevenLabs dashboard, review each character's prompt and first message against its personality in `characters.ts`. Review Ebrahim's scoring field descriptions for clarity. Suggest wording changes to Amin and Ebrahim.

### 1:50: Test run #1
- [ ] Run the checklist and compare it against the baseline.
- [ ] File each bug as a GitHub Issue with steps to reproduce, expected vs actual, and an owner:
  - **Shayan:** platform and build
  - **Amin:** voice
  - **Ebrahim:** scoring

### 1:50–2:30: Re-test and Later backlog
- [ ] Re-test the fixes.
- [ ] Write `docs/backlog.md`: the [Later list](../PLAN.md#7-later-what-we-can-add-next), with rough size (S/M/L), value and dependencies for each item. Include the **Fallacy Spotter** idea:
  - a character reads a realistic argument with a fallacy
  - the user names the fallacy and explains it
  - scored on accuracy and clarity
  - Junior, Themed and Challenge variants
  - which existing pieces it could reuse: map, characters, voice and scoring

### 2:30: Test run #2 and code freeze
- [ ] Run the full checklist again.
- [ ] **Approve the freeze,** or name the blockers.

### 2:30–3:00
- [ ] Demo run-through of the Lovable-free app.
- [ ] Present the backlog so the team can pick what to add next.

## Hand-offs

| You give | To | By |
|---|---|---|
| Baseline results | Everyone | 0:50 |
| Voices picked | Amin | 0:50 |
| Prompt and scoring wording feedback | Amin, Ebrahim | 1:50 |
| Bug issues with owners | Everyone | 1:50 and 2:30 |
| `docs/backlog.md` | Everyone | 2:30 |

| You need | From | By |
|---|---|---|
| Help running the app locally | Shayan | 0:20 |
| A testable build | Shayan | 1:50 |

## Done when
- The baseline and test run #2 match. Every route behaves as before, and the voice and scoring now run on ElevenLabs.
- Every bug found has an issue and an owner.
- The backlog is written and presented.
