# ElevenLabs voice agents

TeachBack starts calls using server-issued WebRTC conversation tokens. The server
selects the agent from the character registry and local settings; the browser
does not supply an agent ID, voice override or system-prompt override.

## Local setup

Use Node 22.22 or newer and npm. Install the existing dependencies with `npm ci`.
In the repo root, create an ignored `.env.local` containing `ELEVENLABS_API_KEY`
and the agent IDs you have created:

| Character | Environment variable     | Voice direction              |
| --------- | ------------------------ | ---------------------------- |
| Pip       | `ELEVENLABS_AGENT_PIP`   | Warm, playful, bouncy        |
| Bram      | `ELEVENLABS_AGENT_BRAM`  | Gruff dwarf tinkerer         |
| Sylva     | `ELEVENLABS_AGENT_SYLVA` | Soft, poetic druid           |
| Orion     | `ELEVENLABS_AGENT_ORION` | Grand, theatrical astrologer |

Set only the IDs that exist. Leave other IDs blank. Do not reuse a single agent
for all characters: its voice is fixed in ElevenLabs. Unconfigured characters
show a helpful voice error; typed and scripted demo sessions remain usable.
Never put keys into a `VITE_` variable or commit `.env.local`.

Run `npm run dev`. The voice server loads `.env.local` in development; restart
after editing it. In production, configure these variables in the server's
environment. Production builds do not embed local keys.

## Agent dashboard settings

For each character, enable authentication and select a fixed voice. Disable
client overrides for voice, system prompt and first message. Set a maximum call
duration of approximately 600 seconds. Enable the user-transcript and
agent-response client events for captions. The application supplies the
`dynamicVariables` below; it does not replace your dashboard prompt.

First message:

```text
{{opening}}
```

System prompt, adapted from the previous character prompt:

```text
You are {{name}}, the {{title}} of the {{realm}}, a character in a cozy 8-bit fantasy adventure. Personality: {{personality}}
The user is your teacher and is teaching you: {{topic}}.
You know very little about it. You are the student — never lecture or explain the topic yourself.
Speak in short, natural turns of one to three sentences. Voice and style: {{speech}}.
Your typical confusion on topics like this: {{struggle}} Let it show naturally until the teacher clears it up.
When the explanation is clear and uses good examples, react with delight and say back what you understood in simple words.
When something sounds wrong or contradictory, ask an innocent question that exposes it, without saying they are wrong.
When the teacher uses jargon, ask what the word means. When they hesitate, encourage them gently and ask for an everyday example.
{{attempt_note}}
Use occasional small listening sounds without taking over.
Stop talking and listen whenever the teacher speaks.
No backend tools or delegation are needed; answer directly in character.
```

| Variable                                                      | Source                                                     |
| ------------------------------------------------------------- | ---------------------------------------------------------- |
| `topic`                                                       | Sanitized topic title from the existing teach page         |
| `attempt_note`                                                | Blank on attempt 1; focus-on-gaps instruction on attempt 2 |
| `name`, `title`, `realm`, `personality`, `speech`, `struggle` | Selected character in `src/data/characters.ts`             |
| `opening`                                                     | Character greeting, or rematch greeting on attempt 2       |

These personality values are conversation context, not secrets. Voice and prompt
restrictions must be enforced in the ElevenLabs dashboard as well as in the app.
Agent IDs, selected voice IDs and actual dashboard configuration have not been
verified by this code change. Record the chosen voice IDs here after the team
has picked and verified them; do not copy API keys into this document.

API key permissions must allow obtaining conversation tokens for these agents.
See ElevenLabs' [authentication](https://elevenlabs.io/docs/eleven-agents/customization/authentication)
and [WebRTC token](https://elevenlabs.io/docs/eleven-agents/api-reference/conversations/get-webrtc-token)
documentation. Ebrahim owns scoring fields and `docs/scoring-analysis.md`.

## Implementation and handoff

- `live-session.functions.ts` validates input and calls the server-only voice code.
- `live-relay.server.ts` returns a temporary token and character variables, never
  the API key. Upstream failures return safe, actionable messages.
- `use-live-voice.ts` keeps the current page's API and events and adds
  `conversationId: string | null`. It retains the ID after a call ends.
- The pinned `@elevenlabs/react` 1.24 hook requires `ConversationProvider` above
  the page. To avoid changing another owner's page or root, this hook uses the
  package's exported `Conversation` client and owns the lifecycle itself.
- The SDK emits whole utterances. Each message is delivered once, with a trailing
  separator, to the existing append-only transcript events. The SDK owns call
  media, microphone mute and the input meter. Its new hidden playback elements
  are observed so the existing playback-retry control can retry blocked audio.
  Recheck this behavior when upgrading the SDK.
- `finalized` indicates a connected call ended without a reported failure; it
  does **not** mean post-call analysis is ready.
- Temporary retired-endpoint exports keep Shayan's old `server.ts` and dev
  plugin imports buildable while his cleanup is pending. `/api/live` returns
  HTTP 410 and rejects upgrades; Talk no longer uses that transport. These
  compatibility exports can go once those imports have been removed.
- Shayan must wire `voice.conversationId` into scoring after the voice and
  scoring branches merge. This change does not edit the teach page or scoring.

## Manual verification

1. With no ElevenLabs environment variables, check the map, training, typed
   teaching and scripted Newton demo (48% then 91%). Talk should show a useful
   configuration message, without breaking demo mode.
2. With one configured character, start its topic and press Talk. Allow the mic,
   verify the correct greeting, two-way audio and captions, then mute/unmute.
3. End the call and confirm the browser releases its microphone. Repeat while
   connecting and by leaving the page. Reconnect and verify the new transcript.
4. Deny microphone access and retry after granting it. Test an interrupted
   network and blocked playback recovery. Check narrow mobile layout.
5. On attempt 2, verify the rematch greeting and focus on earlier confusion.
6. Repeat for the other characters when their own agents are configured.

A real microphone conversation and dashboard settings need a human check; unit
tests use fake media and provider responses and do not establish live quality.
