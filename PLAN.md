# TeachBack: Remove Lovable

> Team of 4 (Shayan, Amin, Ebrahim, Aamir). Three of us code with AI agents.
> Last updated: 2026-11-28. This is the shared overview. **Each person's tasks are in [`plans/`](plans/).**

## Goal

**Keep TeachBack as it is (same structure, routes, screens and features) and remove everything Lovable.**

The app's two AI features, live voice and scoring, currently run through Lovable's paid AI gateway. Removing Lovable switches them off, so we rebuild them on **ElevenLabs** so they work **the same as today**.

**No new features in this phase.** Once it's done, we choose what to add from the [Later](#7-later-what-we-can-add-next) list.

> **Guiding rules**
> - Don't change routes, file names, exported names or types unless a Lovable removal needs it.
> - The app must keep working at every merge. Demo mode (no API keys) must always run.
> - **`AGENTS.md` is out of scope.** Nobody edits it as part of this plan.

---

## 1. What the app does today

**TeachBack** is a voice-first learning app based on the Feynman technique: *you learn a topic by teaching it.* It's styled as an 8-bit RPG. The user teaches a science topic out loud to a curious AI "apprentice", then gets a report showing gaps and misconceptions, reviews them, and teaches again.

| Route | What it does |
|---|---|
| `/` | Title screen |
| `/map` | Overworld map with 6 walkable topic pins (`QuestBoard.tsx`); `/topics` redirects here |
| `/learn/$topic` | Step-by-step training with checkpoints and SVG animations |
| `/teach/$topic?attempt=1\|2` | Voice encounter with the character: **live voice**, typed replies (scripted mock), demo lines, timer, mic meter |
| `/report/$topic` | Score, 4 categories, explained / missing / misconceptions, struggle quotes, concept map. Uses **live scoring**, with a sample report as the fallback. |
| `/review/$topic` | Gaps to fix before the rematch (hard-coded Newton data) |
| `/progress/$topic` | Attempt 1 vs attempt 2 (partly hard-coded Newton data) |

- **Content:**
  - 6 topics (`src/data/topics.ts`)
  - 4 characters: Pip, Bram, Sylva and Orion (`src/data/characters.ts`)
  - training (`training.ts`) and lessons (`lessons.ts`)
  - the scripted Newton demo, which scores 48% then 91% (`demo.ts`)
- **Service layer:** pages call `src/services` (`ConversationService`, `AssessmentService`), which have mock implementations.
- **State:** localStorage (`src/lib/session-context.tsx`), with pure tested helpers in `src/lib/session.ts`.
- **Tests (Vitest):** `session`, `training`, `app-routing`, `microphone`, `character-voices`.

---

## 2. Everything Lovable, and what happens to it

| Lovable item | Where | Action | Owner |
|---|---|---|---|
| Live voice relay to Lovable's gateway (`openai/gpt-live-1`) | `src/lib/live-relay.server.ts` | **Keep the file; rewrite the insides** for ElevenLabs Agents | Amin |
| Browser voice transport (WebRTC + WebSocket to `/api/live`) | `src/hooks/use-live-voice.ts` | **Keep the hook's name and return shape; rewrite the insides** with `@elevenlabs/react` | Amin |
| Dev-server WebSocket relay | `live-vite-plugin.ts`, and its line in `vite.config.ts` | Delete; ElevenLabs connects from the browser | Shayan |
| `/api/live` dispatch | `src/server.ts` | Remove | Shayan |
| Scoring through Lovable's gateway (`openai/gpt-6-astra`) | `src/lib/assess.functions.ts` | **Keep the file; rewrite the insides** to use ElevenLabs post-call analysis and return the same `Report` | Ebrahim |
| `LOVABLE_API_KEY` | relay, scoring, tests | Remove; use ElevenLabs keys in `.env.local` | Amin, Ebrahim |
| `ai`, `@ai-sdk/openai`, `ws`, `@types/ws` packages | `package.json` | Remove once nothing imports them | Shayan |
| `@lovable.dev/vite-tanstack-config` | `vite.config.ts` | Replace with an explicit Vite config, **timeboxed to 30 minutes**. If it fights back, keep it for now: it works locally. | Shayan |
| Lovable error reporting | `src/lib/lovable-error-reporting.ts`, `__root.tsx` | Delete; `console.error` is enough | Shayan |
| `.lovable/` folder (Lovable's own notes; nothing in the app reads it) | repo root | Delete, after copying the north-star goal and metric into `README.md` | Shayan |
| Lovable text | `README.md`, the `@Lovable` meta tag in `__root.tsx`, comments in `start.ts`, `server.ts` and `vite.config.ts` | Rewrite or remove | Shayan |
| Lovable GitHub sync | GitHub org settings | **None. Checked 2026-11-28:** no Lovable GitHub App or webhook on `AB-Repo`. The code was downloaded and uploaded by hand. Nothing to do. | — |

**What stays unchanged:**
- all the routes, pages and components
- `src/data/*`
- `src/lib/session.ts` and `training.ts`
- the `src/services` interfaces and mocks
- demo mode
- the review and progress pages

---

## 3. Target stack

| Concern | Today | After |
|---|---|---|
| App | TanStack Start via Lovable's config | The same TanStack Start app, run locally (`npm run dev`) |
| Live voice | Lovable gateway relay | **ElevenLabs Agents**: one agent per character, so the voice is fixed on the server |
| Scoring | Lovable gateway LLM | **ElevenLabs post-call analysis**, mapped to the existing `Report` type |
| State | localStorage | localStorage (unchanged) |
| Secrets | Lovable Secrets | `.env.local` (already git-ignored), plus a committed `.env.example` |

```
.env.example
ELEVENLABS_API_KEY=
ELEVENLABS_AGENT_PIP=
ELEVENLABS_AGENT_BRAM=
ELEVENLABS_AGENT_SYLVA=
ELEVENLABS_AGENT_ORION=
```

**Rules we keep:**
- Pages never call AI directly; they go through `src/services`.
- The server picks the character's persona and voice. **The browser never chooses a voice** (`character-voices.test.ts` keeps testing this).
- API keys stay on the server.

### The two small interface changes
Nothing else in the code's interfaces changes. These two are needed because post-call analysis is looked up by conversation id:
- `use-live-voice.ts` also returns `conversationId`.
- `AssessmentService.assess(topicId, attempt, transcript, conversationId?)` takes an **optional** `conversationId`. If there isn't one (typed or demo session), it returns the sample report, as it does today.

The one line that connects them (passing `voice.conversationId` into `assessment.assess()` in `teach.$topic.tsx`) is added by **Shayan after both PRs merge**, so Amin and Ebrahim never depend on each other's code.

---

## 4. Team

| Person | Role | Plan | AI coding agent? |
|---|---|---|---|
| **Shayan** | Platform: removes the Lovable build, config and files; README; merges | [plans/shayan.md](plans/shayan.md) | Yes |
| **Amin** | Live voice: replaces the Lovable voice relay with ElevenLabs | [plans/amin.md](plans/amin.md) | Yes |
| **Ebrahim** | Scoring: replaces Lovable scoring with ElevenLabs post-call analysis | [plans/ebrahim.md](plans/ebrahim.md) | Yes |
| **Aamir** | Planning & testing: baseline test, regression checklist, voices and prompts review, test runs, the "Later" backlog | [plans/aamir.md](plans/aamir.md) | No |

### Every pull request, in merge order
Each PR has one owner and touches only that owner's files, so no two PRs edit the same file at the same time. Shayan reviews and merges every PR.

| # | Owner | Branch | Files | Merge after | Target |
|---|---|---|---|---|---|
| 1 | Ebrahim | `ebrahim/elevenlabs-react` | `package.json`, `package-lock.json` (adds `@elevenlabs/react` only) | — (first) | 0:20 |
| 2 | Shayan | `shayan/remove-lovable` | `server.ts`, `start.ts`, `__root.tsx`, `vite.config.ts`, `live-vite-plugin.ts` (delete), `lovable-error-reporting.ts` (delete), `.lovable/` (delete), `README.md`, `package.json` (removes `ws`, `@types/ws`) | #1 | 0:50 |
| 3 | Shayan | `shayan/env-and-readme` | `.env.example` (new), `README.md`, `bun.lock` and `bunfig.toml` (optional delete) | #2 | 1:50 |
| 4 | Amin | `amin/elevenlabs-voice` | `live-relay.server.ts`, `live-session.functions.ts` (new), `use-live-voice.ts`, `character-voices.test.ts`, `microphone.test.ts`, `docs/agent-config.md` (new) | #2 | 1:50 |
| 5 | Ebrahim | `ebrahim/elevenlabs-scoring` | `assess.functions.ts`, `live-assessment.ts`, `types.ts`, `assessment.test.ts` (new), `docs/scoring-analysis.md` (new) | #1 | 1:50 |
| 6 | Shayan | `shayan/wire-conversation-id` | `teach.$topic.tsx` (one line), `package.json` (removes `ai`, `@ai-sdk/openai`) | #4 and #5 | 2:15 |
| 7 | Aamir | `aamir/test-checklist` | `docs/test-checklist.md` (new) | anytime | 1:50 |
| 8 | Aamir | `aamir/backlog` | `docs/backlog.md` (new) | anytime | 2:30 |

#4 and #5 can merge in either order. Bug fixes after test runs go on a new branch from the owner, such as `amin/fix-mute`, touching only that owner's files.

### Team rules
- **Never force-push or rewrite `main`.** Work on short-lived branches and merge through PRs, which Shayan merges.
- **Everyone uses npm.**
- **AI agents only edit their owner's files** (listed in each plan file).
  - Don't rename anything.
  - Don't refactor beyond the task.
  - Don't touch `AGENTS.md`.

---

## 5. Timeline

| Time | Shayan | Amin | Ebrahim | Aamir |
|---|---|---|---|---|
| **0:00–0:20** | Set up the branches; help Aamir run the app | Check ElevenLabs access; share keys | **PR: add `@elevenlabs/react` only** (merges first); read `assess.functions.ts` and the `Report` type | **Kickoff**; start the baseline test of the current app |
| 0:20–0:50 | **Remove the Lovable build, config and files** | Create the 4 character agents | Configure the analysis fields on the agents (with Amin) | Finish the baseline; pick voices with Amin |
| **0:50 checkpoint** | Merge platform cleanup; everyone updates from `origin/main` | | | Call the checkpoint |
| 0:50–1:50 | README, `.env.example`, package cleanup | New insides for `live-relay.server.ts` and `use-live-voice.ts` | New insides for `assess.functions.ts`; mapping tests | Regression checklist; review the persona and scoring prompts |
| **1:50 checkpoint** | A voice call works end to end | | | **Test run #1**, file issues |
| 1:50–2:30 | Merge; wire `conversationId` into Finish; integrate, fix bugs | Fix voice bugs | Fix scoring bugs | Re-test fixes; write the Later backlog |
| **2:30 code freeze** | | | | **Test run #2**, approve the freeze |
| 2:30–3:00 | Final merge to `main` | Bug fixes only | Bug fixes only | Demo run-through; present the Later backlog to the team |

---

## 6. Definition of done

- [ ] No Lovable code, config, packages, files or `LOVABLE_API_KEY` remain. Keeping the Vite config package is acceptable if its swap is still in progress.
- [ ] `npm install && npm run dev` works on a clean machine with only `.env.local`.
- [ ] Every route behaves as it did before (checked against Aamir's baseline).
- [ ] A live voice call with each of the 4 characters works, in that character's own voice.
- [ ] **Finish** after a voice call produces a real report from ElevenLabs analysis. Typed or demo sessions still show the sample report.
- [ ] Demo mode works with no keys, and the scripted Newton demo still goes from 48% to 91%.
- [ ] `npm test` and `npm run lint` pass. `character-voices.test.ts` is updated for ElevenLabs and still proves the browser can't choose a voice.

---

## 7. Later: what we can add next

Discuss these once the definition of done is met. Aamir keeps the backlog in [plans/aamir.md](plans/aamir.md).

- **Fallacy Spotter mode:** a teammate's idea. A character reads a realistic argument based on a real situation that contains a logical fallacy. The user names the fallacy and explains it, and is scored on accuracy and clarity. It could include Junior, Themed and Challenge (coffee shop) variants. It could reuse the map, the characters, the voice and the scoring.
- **Parallel:** fact-check what the learner says, with sources, and research content for new or custom topics.
- **VEED:**
  - talking video versions of the characters
  - lesson explainer clips
  - a shareable recap video
- **Review and progress pages:** build them from the real report data instead of hard-coded Newton content.
- **Richer content** for the 5 topics other than Newton.
- **Supabase (free tier):** accounts and progress across devices. Only if needed.

---

## 8. Decisions log

| Date | Decision | Why |
|---|---|---|
| 2026-11-28 | This phase only: keep TeachBack's structure and features, and remove Lovable | Get a clean, Lovable-free base before adding anything |
| 2026-11-28 | Rebuild live voice and scoring on ElevenLabs (one agent per character, post-call analysis) | Both stop working when the Lovable gateway is removed; the team has ElevenLabs credits |
| 2026-11-28 | Fallacy Spotter, VEED, Parallel and Supabase moved to Later | Not part of removing Lovable |
| 2026-11-28 | `AGENTS.md` is out of scope | A teammate maintains it separately |
| 2026-11-28 | Roles: Shayan platform, Amin voice, Ebrahim scoring, Aamir planning and testing | Aamir has no AI coding agent |
| 2026-11-28 | No Lovable link to disconnect | The `AB-Repo` org has no Lovable GitHub App and no webhooks; the code was uploaded by hand |
| 2026-11-28 | `TEAM_RULES.md` is the single source for git and ownership rules; `plans/coordination.md` deleted | It contradicted `TEAM_RULES.md` on rebasing, branch names and read order |
| 2026-11-28 | Shayan wires `voice.conversationId` into `teach.$topic.tsx` after the voice and scoring PRs both merge | Removes the code dependency between Amin and Ebrahim |
| 2026-11-28 | Ebrahim adds `@elevenlabs/react` in a dependency-only PR that merges first | One early lockfile change instead of parallel `package.json` edits |
| 2026-11-28 | Amin may add `src/lib/live-session.functions.ts` | Browser code can't import `*.server.ts`; matches the `assess.functions.ts` pattern |
| 2026-11-28 | Scoring docs go in `docs/scoring-analysis.md`, not a section of `docs/agent-config.md` | Two branches creating the same new file would conflict |
| 2026-11-28 | Scoring fields: the five scores are ElevenLabs `number` fields; the list fields are `string` fields holding JSON, parsed and validated on the server | ElevenLabs data collection only supports scalar values (Ebrahim's spike) |
| 2026-11-28 | `@lovable.dev/vite-tanstack-config` replaced with an explicit `vite.config.ts`; `vite build` targets Nitro's `node-server` preset | Removes the last Lovable package; the app runs with `node .output/server/index.mjs` instead of on Lovable's Cloudflare hosting |
| 2026-11-28 | Formatting fixed once with Prettier, plus `.gitattributes` (LF) and `endOfLine: "auto"` | `main` failed lint; done before code branches existed so it couldn't conflict |
