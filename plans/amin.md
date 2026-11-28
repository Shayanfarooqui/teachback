# Amin: Live voice (Lovable relay → ElevenLabs)

> Part of [PLAN.md](../PLAN.md). Read the Goal and §2–§3 first.
> You use an AI coding agent.

## Start here
- **Read first:** `TEAM_RULES.md`, `PLAN.md` (especially the PR table in §4), this file, then `AGENTS.md`.
- **Your PR:** #4 `amin/elevenlabs-voice`. Branch from `origin/main` after Shayan's #2 merges at 0:50. You can do the dashboard work before then; it needs no branch.
- **Bug fixes** after test runs go on new branches such as `amin/fix-<short-name>`.
- **Prompt for your agent:**
  ```text
  Read TEAM_RULES.md, PLAN.md, plans/amin.md and AGENTS.md, in that order.
  You are working for Amin. Work on branch amin/elevenlabs-voice from the latest
  origin/main. Do the tasks in plans/amin.md, editing only the files listed
  there. Don't edit package.json or any page. Stop and ask if anything needs
  another person's file. When done, run npm test, npm run lint and npm run
  build, and report exactly what you ran and the results.
  ```

## Your role
Replace the Lovable voice relay with ElevenLabs Agents, so that talking to Pip, Bram, Sylva and Orion works **the same as today**:
- same characters, personalities and greetings
- the rematch greeting on attempt 2
- the live transcript in the encounter
- the mic meter and mute

**Keep the file names and the shapes the teach page already uses.**

## Files you own
Your AI agent should only edit these:

- `src/lib/live-relay.server.ts`: rewrite the insides (server-only logic: character → agent, persona variables, ElevenLabs token request)
- `src/lib/live-session.functions.ts` (new): the TanStack server function the hook calls. Browser code can't import `*.server.ts` files, so the server function lives here and calls into `live-relay.server.ts`, the same pattern as `assess.functions.ts`.
- `src/hooks/use-live-voice.ts`: rewrite the insides
- `src/test/character-voices.test.ts`, `src/test/microphone.test.ts`
- `docs/agent-config.md` (new): the agent settings, so anyone can rebuild them. Ebrahim documents scoring in his own `docs/scoring-analysis.md`.

`@elevenlabs/react` arrives through Ebrahim's dependency-only PR, which merges first. Branch from `origin/main` after it lands. Don't edit `package.json`, `AGENTS.md`, the pages (including `teach.$topic.tsx`) or anyone else's files.

## Tasks

### 0:00–0:20
- [ ] Check ElevenLabs access and share the API key with the team through a password manager, never in the repo.

### 0:20–0:50: Create the agents (with Aamir for voices, and Ebrahim for the analysis fields)
- [ ] Create **one agent per character**: Pip, Bram, Sylva and Orion. Each agent has a fixed voice, which Aamir helps pick.
- [ ] **Take turns in the dashboard with Ebrahim:** finish the prompt, first message and limits, then tell Ebrahim the agents are his to add the analysis fields. Don't edit the same agent at the same time.
- [ ] Prompt: port `pipInstructions()` from the current `live-relay.server.ts`. Use dynamic variables for what changes per call:
  - `{{topic}}`
  - `{{attempt_note}}` (the "this is the second lesson…" line, or blank)
  - `{{name}}`, `{{title}}`, `{{realm}}`, `{{personality}}`, `{{speech}}`, `{{struggle}}`
- [ ] First message: `{{opening}}`. The server sends the character's `greeting` or `rematchGreeting` from `characters.ts`.
- [ ] Set a **max call duration** of about 10 minutes to protect credits.
- [ ] **Do not** allow the browser to override the voice or prompt.
- [ ] Put the agent IDs in `.env.local` using the names in [PLAN.md §3](../PLAN.md#3-target-stack).

### 0:50–1:50: Rewrite the insides
- [ ] **`live-relay.server.ts`**
  - Keep the idea behind `getLiveConfig`:
    - read `topic`, `attempt` and `character` from the request
    - **ignore any voice the browser sends**
    - build the persona variables from `characters.ts`
  - Replace the Lovable gateway and WebSocket relay code with a TanStack server function in `live-session.functions.ts`. It calls ElevenLabs with `ELEVENLABS_API_KEY` for a signed URL or conversation token for **that character's agent**, then returns only the token and the dynamic variables.
  - Remove `LOVABLE_API_KEY` and every gateway header.
- [ ] **`use-live-voice.ts`**
  - **Keep the hook's options** `{ url, onEvent }`. The teach page passes `url: "/api/live?topic=…&attempt=…&character=…"` ([teach.$topic.tsx:93](../src/routes/teach.$topic.tsx#L93)); read `topic`, `attempt` and `character` from that string's query and pass them to the server function, so the page doesn't change. Note that `topic` is the topic's **title**, not its id.
  - **Keep the hook name, `microphoneErrorMessage` and the return shape:** `status`, `error`, `hasConnected`, `finalized`, `muted`, `setMuted`, `playbackBlocked`, `resumePlayback`, `microphoneLabel`, `inputLevel`, `inputDetected`, `start`, `stop`, `audioRef`. Add `conversationId: string | null` (null until a call connects). Shayan wires it into the teach page after your PR merges.
  - Replace the WebRTC and WebSocket code with `@elevenlabs/react` `useConversation`.
  - Keep emitting the events `teach.$topic.tsx` already listens for, so the page doesn't change:
    - `app.connected`
    - `session.input_transcript.delta` (user speech)
    - `session.output_transcript.delta` (character speech)
  - Keep the mic input level meter and mute working. Use the SDK's input volume if available; otherwise keep the current `AnalyserNode` approach.
- [ ] Update `character-voices.test.ts`:
  - each character maps to its own agent ID
  - a browser-supplied `voice` or prompt is ignored
  - no `LOVABLE_API_KEY` is needed
- [ ] Keep `microphone.test.ts` passing.
- [ ] **1:50 checkpoint:** a voice call works with all 4 characters, with the live transcript showing in the encounter.

### 1:50–2:30
- [ ] Fix the voice bugs Aamir files.
- [ ] Write `docs/agent-config.md`: the prompt, variables, first message, voice per character and limits.

### 2:30–3:00
- [ ] Bug fixes only.

## Hand-offs

| You need | From | By |
|---|---|---|
| Voices picked | Aamir | 0:50 |
| `@elevenlabs/react` merged to `main` | Ebrahim | 0:20 |

| You give | To | By |
|---|---|---|
| Agent IDs and env variable names | Shayan, Ebrahim | 0:50 |
| "Agents ready for analysis fields" (dashboard turn) | Ebrahim | 0:40 |
| Voice PR with `conversationId` in the hook | Shayan | 1:50 |

## Done when
- All 4 characters can be talked to by voice, each in their own voice, with the right greeting on attempt 1 and attempt 2.
- The teach page works without changes to its event handling. The transcript, mic meter, mute and end-call all work.
- No Lovable code or key remains in the voice path, and the browser can't choose a voice (tested).
