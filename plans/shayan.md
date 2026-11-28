# Shayan: Platform (remove the Lovable build, config and files)

> Part of [PLAN.md](../PLAN.md). Read the Goal and §2 first.
> You use an AI coding agent. You own the repo and merging.

## Start here
- **Read first:** `TEAM_RULES.md`, `PLAN.md` (especially the PR table in §4), this file, then `AGENTS.md`.
- **Your PRs:**
  - #2 `shayan/remove-lovable`: the 0:20–0:50 tasks. Branch after Ebrahim's #1 merges.
  - #3 `shayan/env-and-readme`: `.env.example` and the README rewrite. Branch after #2 merges.
  - #6 `shayan/wire-conversation-id`: the one teach-page line and removing `ai` / `@ai-sdk/openai`. Branch after #4 and #5 merge.
- **You review and merge every PR**, including Aamir's docs PRs.
- **Prompt for your agent:**
  ```text
  Read TEAM_RULES.md, PLAN.md, plans/shayan.md and AGENTS.md, in that order.
  You are working for Shayan. Work on branch <branch> from the latest origin/main.
  Do the tasks in plans/shayan.md for that branch only, editing only the files
  PLAN.md §4 lists for that PR. Stop and ask if anything needs another person's
  file. When done, run npm test, npm run lint and npm run build, and report
  exactly what you ran and the results.
  ```

## Your role
- Remove every Lovable piece that isn't AI: the build config, error reporting, files, text and packages.
- Keep the app running at every merge.
- Merge everyone's PRs.

## Files you own
Your AI agent should only edit these:

- `package.json`, `vite.config.ts`, `live-vite-plugin.ts` (delete), `.env.example` (new)
- `src/server.ts`, `src/start.ts`, `src/routes/__root.tsx`
- `src/lib/lovable-error-reporting.ts` (delete)
- `.lovable/` (delete), `README.md`
- `src/routes/teach.$topic.tsx`: **one change only**, after Amin's and Ebrahim's PRs are both merged (see 1:50–3:00)

Don't touch `AGENTS.md` or anyone else's files. Ebrahim's first PR adds `@elevenlabs/react` to `package.json` and the lockfile. Merge it before your own PR and branch from `origin/main` after it lands.

## Tasks

### 0:00–0:20: Before anyone pushes
- [x] Check for a Lovable link. Done 2026-11-28: the `AB-Repo` org has no Lovable GitHub App and no webhooks, so there's nothing to disconnect.
- [ ] Help Aamir run the app once, so he can do his baseline test before anything changes.
- [ ] Remind the team:
  - never force-push or rewrite `main`
  - use short-lived branches and PRs
  - everyone uses npm
- [ ] Run `npm install && npm run dev && npm test` on the current `main` so you know the starting point works.

### 0:20–0:50: Remove the Lovable build, config and files (PR #2, `shayan/remove-lovable`)
- [ ] First merge Ebrahim's dependency-only PR #1 (`@elevenlabs/react`), then branch from the updated `origin/main`.
- [ ] Delete `.lovable/`. It only holds Lovable's own notes, and nothing in the app reads it. First copy the north-star goal and metric from `.lovable/north-star/north-star.md` into `README.md`.
- [ ] Delete `src/lib/lovable-error-reporting.ts` and its import and use in `__root.tsx`. Keep `console.error`.
- [ ] Fix the `@Lovable` meta tag in `__root.tsx`.
- [ ] Delete `live-vite-plugin.ts` and remove `liveVoiceDev()` from `vite.config.ts`. Then remove `ws` and `@types/ws` from `package.json`: that plugin was their only user.
- [ ] Remove the `/api/live` branch in `src/server.ts`. Keep the rest of the SSR error handling.
- [ ] Remove the Lovable comments in `src/server.ts`, `src/start.ts` and `vite.config.ts`.
- [ ] Replace `@lovable.dev/vite-tanstack-config` with an explicit Vite config: TanStack Start (server entry `server`), `@vitejs/plugin-react`, `@tailwindcss/vite` and `vite-tsconfig-paths`, with Nitro set to a Node preset for `build`.
  - **Timebox it to 30 minutes.** If it fights back, keep the package for now, since it works locally, and note this in the Decisions log.
- [ ] Check that `npm run dev`, `npm test` and `npm run lint` pass.
  - Voice will be off until Amin's work lands. That's expected, because it already needs a Lovable key.
  - Your changes don't touch the relay, so `character-voices.test.ts` should still pass. If it doesn't, tell Amin; don't edit it.
- [ ] **0:50 checkpoint:** merge and tell everyone to update from `origin/main` (rebase if their branch isn't pushed yet, otherwise merge it in).

### 0:50–1:50: Clean up (PR #3, `shayan/env-and-readme`)
- [ ] Add `.env.example` with the ElevenLabs variable names from [PLAN.md §3](../PLAN.md#3-target-stack).
- [ ] Rewrite `README.md`:
  - what TeachBack is
  - setup (`npm install`, `.env.local`, `npm run dev`)
  - scripts
  - how demo mode works without keys
- [ ] Optional: delete `bun.lock` if everyone is on npm.

### 1:50–3:00: Integrate
- [ ] Merge Amin's #4 and Ebrahim's #5.
- [ ] Then, on PR #6 `shayan/wire-conversation-id`:
  - Remove `ai` and `@ai-sdk/openai` from `package.json`; nothing imports them any more.
  - Pass `voice.conversationId` into `assessment.assess(...)` inside `end()` in `teach.$topic.tsx` ([line 140](../src/routes/teach.$topic.tsx#L140)). **Change nothing else on the page.**
- [ ] Check that a voice call then **Finish** gives a real report, and typed or demo sessions still give the sample report and its note.
- [ ] Run the full flow: map, learn, teach (voice), report, review, teach again, progress.
- [ ] Fix the bugs Aamir files.
- [ ] After the 2:30 freeze, do the final merge to `main`.

## Hand-offs

| You give | To | By |
|---|---|---|
| Platform cleanup merged | Everyone | 0:50 |
| `conversationId` wired into Finish | Aamir (for testing) | 2:30 |

| You need | From | By |
|---|---|---|
| Dependency PR (`@elevenlabs/react`) | Ebrahim | 0:20 |
| Voice rewrite PR | Amin | 1:50 |
| Scoring rewrite PR | Ebrahim | 2:30 |
| Bug issues | Aamir | 1:50 and 2:30 |

## Done when
- No Lovable files, packages, comments, meta tags or error reporting remain.
- `npm install && npm run dev` works on a clean machine, and `npm test` and `npm run lint` pass.
- The README describes how to run the app without Lovable.
