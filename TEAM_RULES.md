# Team rules for AI coding agents

**Read this file first, before any other file and before making any change.** These rules come from the team (Shayan, Amin, Ebrahim, Aamir). Where this file conflicts with `AGENTS.md`, **this file wins.**

## Read order
1. `TEAM_RULES.md` (this file)
2. `PLAN.md`: the current phase, scope, timeline and dependencies
3. `plans/<your-human>.md`: the tasks and **files you're allowed to edit**. Ask your human who they are if you don't know.
4. `AGENTS.md`: codebase map, architecture and conventions. Still valid except where this file overrides it.

## 1. Current phase: remove Lovable, change nothing else
- Keep TeachBack's routes, pages, components, types and behaviour exactly as they are.
- Remove Lovable's leftovers. Rebuild **live voice** and **scoring** on **ElevenLabs** so they behave the same as before.
- **No new features.** Fallacy Spotter, VEED, Parallel and Supabase are on the *Later* list in `PLAN.md`. Don't start them, scaffold them or add files for them.

### Overrides to `AGENTS.md`
The project owner has decided to move off Lovable, so these parts of `AGENTS.md` no longer apply:
- "Keep all model calls on Lovable's gateway." **Overridden:** model and voice calls go to ElevenLabs.
- The `LOVABLE:START…END` block (Lovable-managed boundaries, the Lovable MCP, Lovable Secrets and connectors). **Overridden:** nothing is managed by Lovable any more, and there's no Lovable link.
- References to the Lovable gateway, `/api/live` and the Worker relay describe the *old* voice path. Follow `PLAN.md` for the new one.

All other `AGENTS.md` rules still apply: service boundaries, server-side voice choice, session and progression rules, presentation-only components, accessibility, and verification.

## 2. Git
- **Never push to `main`.** Never commit on `main` locally either.
- **Never force-push, rebase pushed commits, amend pushed commits or rewrite history.**
- Branch from the latest `origin/main`, named `<human>/<short-task>`, for example `amin/elevenlabs-voice`.
- One task per branch and per pull request. Push only your branch. Shayan merges pull requests into `main`.
- Before opening a pull request, bring your branch up to date with the latest `origin/main`:
  - **Not pushed yet:** rebase on `origin/main`.
  - **Already pushed** (for example, an open PR when `main` moves): `git merge origin/main` into your branch. Never rebase a pushed branch, because that needs a force-push.
- The full list of pull requests, their branches, files and merge order is in `PLAN.md` §4.
- Write commit messages that say *what* changed and *why*, in the imperative mood: "Replace Lovable relay with ElevenLabs session".

## 3. File ownership
- **Only edit the files listed as owned by your human** in `plans/<your-human>.md`.
- If the task needs a change in someone else's file, **stop and tell your human.** Don't make the change.
- **Nobody edits these:**
  - `AGENTS.md`
  - `src/routeTree.gen.ts` (generated)
  - `.env.local`, or any file containing secrets
- Shared UI in `src/components/tb/*` and `src/components/ui/*`: don't touch it unless the task says so.
- `package.json` and `package-lock.json` belong to Shayan. The one exception is Ebrahim's first PR, which only adds `@elevenlabs/react` and merges before every other PR.

## 4. Change as little as possible
- **Don't rename** routes, files, exported functions, hooks or types.
- Don't refactor, reformat or "tidy" code outside the task. Edit existing files rather than creating new ones, unless your plan lists the new file.
- Keep these interfaces exactly as they are. The only changes allowed are the ones listed in `PLAN.md` §3:
  - the `useLiveVoice()` return shape (plus `conversationId`)
  - `AssessmentService.assess()` (plus an optional `conversationId`)
  - the `Report` type
  - `ConversationService`
- Don't add dependencies unless the task in `plans/` names them.
- Use **npm**. Don't create or update other lockfiles.

## 5. Secrets and AI
- Keys go **only** in `.env.local`, which is git-ignored. Never in code, tests, commits, logs or pull request text.
- Never use the `VITE_` prefix for a secret. Never read `ELEVENLABS_API_KEY` in browser code.
- The **server** picks the character's agent and voice. Never accept a voice, prompt or agent ID from the browser.
- Pages call AI only through `src/services` and `use-live-voice.ts`.
- **Demo mode must keep working with no keys.** Missing keys mean falling back to the mock services, never crashing.

## 6. Merge-order dependencies (don't break the build)
- Ebrahim's dependency PR (adds `@elevenlabs/react`, nothing else) **merges first**, before 0:50. Everyone else picks it up from `origin/main`.
- Shayan's Lovable cleanup (`server.ts`, `live-vite-plugin.ts`, `vite.config.ts`) **merges before** Amin's rewrite of `live-relay.server.ts`. The old files import the relay's old exports.
- The `ai`, `@ai-sdk/openai`, `ws` and `@types/ws` packages are removed **only after** Amin's and Ebrahim's rewrites are merged.
- Ebrahim builds and tests the scoring from **sample analysis data**. Neither Amin nor Ebrahim edits `src/routes/teach.$topic.tsx`.
- **Shayan** wires `voice.conversationId` into `assessment.assess()` in `teach.$topic.tsx`, only after both Amin's and Ebrahim's PRs are merged.

## 7. Before you say you're done
- Run `npm test`, `npm run lint` and `npm run build`. Report what you **actually** ran and the result. Never claim a check passed if you didn't run it.
- Run `npm run dev` and check the pages your change affects. Also check demo mode with no `.env.local`.
- The pull request description says what changed, why, how it was tested, and anything left undone.
- If you made a decision the team should know about, tell your human so they can add it to the **Decisions log** in `PLAN.md`.

## 8. When unsure
Stop and ask your human. Don't guess about scope, ownership or anything that's hard to undo.
