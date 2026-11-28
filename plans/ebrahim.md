# Ebrahim: Scoring (Lovable LLM → ElevenLabs post-call analysis)

> Part of [PLAN.md](../PLAN.md). Read the Goal and §2–§3 first.
> You use an AI coding agent.

## Start here
- **Read first:** `TEAM_RULES.md`, `PLAN.md` (especially the PR table in §4), this file, then `AGENTS.md`.
- **Your PRs:**
  - #1 `ebrahim/elevenlabs-react`: adds `@elevenlabs/react` only. Open it by 0:20; it merges before everything else.
  - #5 `ebrahim/elevenlabs-scoring`: the scoring rewrite. Branch from `origin/main` after #1 merges.
- **Bug fixes** after test runs go on new branches such as `ebrahim/fix-<short-name>`.
- **Prompt for your agent:**
  ```text
  Read TEAM_RULES.md, PLAN.md, plans/ebrahim.md and AGENTS.md, in that order.
  You are working for Ebrahim. Work on branch <branch> from the latest
  origin/main. Do the tasks in plans/ebrahim.md for that branch only, editing
  only the files PLAN.md §4 lists for that PR. Don't edit teach.$topic.tsx.
  Stop and ask if anything needs another person's file. When done, run
  npm test, npm run lint and npm run build, and report exactly what you ran
  and the results.
  ```

## Your role
Replace the Lovable-gateway scoring with **ElevenLabs post-call analysis**, so **Finish** after a voice call still produces the same `Report`. The report page, review page and progress page must not need any changes.

You also add `@elevenlabs/react` to the project in one small PR at the very start, so nobody else has to edit `package.json` in parallel.

## Files you own
Your AI agent should only edit these:

- `package.json` and `package-lock.json`: **only in your first PR**, and only to add `@elevenlabs/react` (`npm install @elevenlabs/react`). After that PR merges, they belong to Shayan again.
- `src/lib/assess.functions.ts`: rewrite the insides
- `src/services/live-assessment.ts`, `src/services/types.ts` (only the optional `conversationId` argument)
- `src/test/assessment.test.ts` (new)
- `docs/scoring-analysis.md` (new): the analysis fields, their types and descriptions, so anyone can rebuild them

Don't touch `AGENTS.md`, `PLAN.md`, `src/data/demo.ts` (the `Report` type stays as it is), `src/routes/teach.$topic.tsx` or anyone else's files. Shayan wires `voice.conversationId` into the teach page after your PR and Amin's PR have both merged.

## Tasks

### 0:00–0:20: Dependency PR, then read
- [ ] On branch `ebrahim/elevenlabs-react`, run `npm install @elevenlabs/react`. Commit **only** `package.json` and `package-lock.json`. Run `npm test`, `npm run lint` and `npm run build`, then open the PR and tell Shayan it's ready. It merges before every other PR.
- [ ] Read `assess.functions.ts`, the `Report` type in `src/data/demo.ts`, and how `report.$topic.tsx` renders it.

### 0:20–0:50: Configure the analysis on the agents (after Amin)
- [ ] **Spike first:** check which field types ElevenLabs data collection currently supports.
  - The `Report` type needs lists (`explained`, `missing`, `misconceptions`, `struggles`, `recommendations`, `concepts`).
  - If only single values are supported, use one **string field holding JSON** for the lists.
  - Tell Shayan what you chose, so he can add it to the Decisions log in `PLAN.md`.
- [ ] **Wait for Amin to say the agents are ready.** You take turns in the dashboard: don't edit an agent while he is editing it.
- [ ] Add the data-collection fields to all 4 agents:
  - `overall`, `accuracy`, `clarity`, `depth`, `examples` (numbers 0–100)
  - the list fields above
- [ ] Port the scoring instructions from the current `assess.functions.ts` system prompt into the field descriptions:
  - judge only the teacher's lines
  - quotes in `struggles` must be verbatim
  - exactly 6 concepts, with the most fundamental first
  - "illustrative estimate, not a grade"

### 0:50–1:50: Rewrite the insides (from sample analysis data)
Build and test against a **saved sample** of the ElevenLabs conversation response. You don't need Amin's code or a real call for this.

- [ ] **`assess.functions.ts`**
  - Keep the server function and its return shape `{ report: Report | null; error?: string }`.
  - Input: `topic`, `attempt`, `transcript` and an optional `conversationId`.
  - With `conversationId`: poll the ElevenLabs conversation endpoint until the analysis is ready (timeout about 30 s). Then map the fields to `Report`, keeping the existing clamping and the `POS` / edges layout for the concept map.
  - Without `conversationId`, on timeout, or on error: return `{ report: null, error: "..." }`, exactly like today, so the sample-report fallback and its note still show.
  - Remove `LOVABLE_API_KEY`, the gateway URL and the `ai` / `@ai-sdk/openai` imports. Tell Shayan when they're gone.
- [ ] **Services:** `assess(topicId, attempt, transcript, conversationId?)`. Add the optional argument to `types.ts` and `live-assessment.ts`, and pass it through to `assessTranscript`. The mock in `mock.ts` already takes fewer arguments, which TypeScript accepts, so leave it unchanged.
- [ ] **`assessment.test.ts`:**
  - analysis → `Report` mapping
  - clamping
  - concept layout
  - the fallback when there's no `conversationId`
  - the fallback on a malformed response
- [ ] Open your scoring PR by 1:50.

### 1:50–2:30
- [ ] Once Shayan has wired `conversationId` into the teach page, test that a voice call then **Finish** gives a real report, and typed or demo sessions still give the sample report and its note.
- [ ] Fix the scoring bugs Aamir files.
- [ ] Write `docs/scoring-analysis.md`.

### 2:30–3:00
- [ ] Bug fixes only.

## Hand-offs

| You need | From | By |
|---|---|---|
| Agents created and ready for analysis fields, and their IDs | Amin | 0:40 |

| You give | To | By |
|---|---|---|
| Dependency PR (`@elevenlabs/react`) | Shayan, Amin | 0:20 |
| Analysis field list | Amin, Aamir | 0:50 |
| Field-type decision (for the Decisions log) | Shayan | 0:50 |
| Scoring PR, and "gateway imports removed" | Shayan | 1:50 |

## Done when
- **Finish** after a voice call shows a report built from ElevenLabs analysis, in the same `Report` shape.
- Typed or demo sessions and errors fall back to the sample report with a note, as today.
- The Newton demo still shows 48% then 91% in demo mode.
- No Lovable code or key remains in the scoring path, and the mapping tests pass.
