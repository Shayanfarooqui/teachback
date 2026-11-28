# TeachBack

A voice-first learning game built on the Feynman technique: learn a topic by teaching it to a curious AI companion, see your knowledge gaps, review them, and teach it again.

The journey: title screen → overworld map with six topics → training → teach the companion by voice → gap report → review → rematch → progress.

## North star

Learners understand topics well enough to explain them clearly.

**Metric:** teaching sessions that reach a knowledge-gap report each week.

## Setup

You need Node.js 22.22 or newer and npm. Use npm only; don't add other lockfiles.

```sh
npm install
cp .env.example .env.local   # optional: only needed for live voice and scoring
npm run dev
```

Open http://localhost:8080.

### Demo mode (no keys)

With no `.env.local`, everything still works: the map, training, typed replies, the scripted demo lines, and a sample report. The scripted Newton demo scores 48% on the first attempt and 91% on the rematch.

### Live voice and scoring (ElevenLabs)

Fill in `.env.local` using the names in [`.env.example`](.env.example):

| Variable | Used for |
| --- | --- |
| `ELEVENLABS_API_KEY` | Starting voice calls and fetching post-call analysis |
| `ELEVENLABS_AGENT_PIP`, `_BRAM`, `_SYLVA`, `_ORION` | One agent per character, each with its own fixed voice |

- The dev server loads `.env.local` itself. Restart it after editing the file.
- Keys stay on the server. The browser never chooses a voice, prompt or agent.
- A character without an agent ID shows a voice error; typed and demo sessions still work.
- **Finish** after a voice call builds the report from ElevenLabs post-call analysis. Typed or demo sessions, and any analysis error, show the sample report with a note.

Agent settings (prompt, variables, voices, limits) are in [`docs/agent-config.md`](docs/agent-config.md). The scoring fields are in [`docs/scoring-analysis.md`](docs/scoring-analysis.md).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 8080 |
| `npm test` | Vitest unit tests |
| `npm run lint` | ESLint and Prettier checks |
| `npm run build` | Production build into `.output/` |

### Running the production build

`npm run build` produces a plain Node server. It doesn't read `.env.local` by itself, so pass the keys in:

```sh
node --env-file=.env.local .output/server/index.mjs
```

It listens on port 3000 by default; set `PORT` to change it.

## Working on the project

Read these before changing code:

1. [`TEAM_RULES.md`](TEAM_RULES.md): git, file ownership and secrets rules
2. [`PLAN.md`](PLAN.md): the current phase, PR list and decisions log
3. [`AGENTS.md`](AGENTS.md): codebase map, architecture and conventions

## Built with

- TanStack Start and TanStack Router
- React 19 and TypeScript
- Tailwind CSS 4
- ElevenLabs Agents (`@elevenlabs/react`, `@elevenlabs/elevenlabs-js`)
- Vitest and Testing Library
