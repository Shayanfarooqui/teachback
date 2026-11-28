import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronRight,
  MessageSquare,
  Mic,
  MicOff,
  Pause,
  Play,
  Send,
  Sparkles,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { useEffect, useRef, useState } from "react";
import { StageIndicator } from "@/components/tb/Stages";
import { EncounterScene } from "@/components/tb/EncounterScene";
import { AnalysisLoading } from "@/components/tb/AnalysisLoading";
import { getCharacterForTopic } from "@/data/characters";
import { Waveform } from "@/components/tb/Waveform";
import { Btn, SimBadge } from "@/components/tb/ui";
import type { Mood, Turn } from "@/data/demo";
import { getTopic } from "@/data/topics";
import { assessment, conversation } from "@/services";
import { useSession } from "@/lib/session-context";
import { meta } from "@/lib/meta";

type Status = "idle" | "listening" | "thinking" | "speaking";

export const Route = createFileRoute("/teach/$topic")({
  validateSearch: (s: Record<string, unknown>): { attempt: number } => ({
    attempt: Number(s["attempt"]) === 2 ? 2 : 1,
  }),
  head: ({ params }) =>
    meta(
      `Teach: ${getTopic(params.topic).title}`,
      "Meet a curious apprentice in an RPG encounter and teach them by explaining in your own words.",
    ),
  component: Teach,
});

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Teach() {
  const { topic } = Route.useParams();
  const { attempt } = Route.useSearch();
  const t = getTopic(topic);
  const ch = getCharacterForTopic(topic);
  const navigate = useNavigate();
  const { saveAttempt } = useSession();
  const [turns, setTurns] = useState<Turn[]>(() => conversation.start(topic, attempt));
  const [status, setStatus] = useState<Status>("speaking");
  const [mood, setMood] = useState<Mood>(turns[0]?.mood ?? "curious");
  const [paused, setPaused] = useState(false);
  const [secs, setSecs] = useState(0);
  const [draft, setDraft] = useState("");
  const [ending, setEnding] = useState(false);
  const busy = status === "listening" || status === "thinking";
  const quietTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function appendLive(speaker: Turn["speaker"], delta: string) {
    setTurns((p) => {
      const last = p[p.length - 1];
      if (last && last.speaker === speaker && last.live)
        return [...p.slice(0, -1), { ...last, text: last.text + delta }];
      return [...p, { speaker, text: delta.trimStart(), live: true }];
    });
  }
  function onVoiceEvent(e: LiveEvent) {
    if (e.type === "app.connected") {
      setTurns([]);
      setStatus("idle");
      setMood("curious");
      return;
    }
    const delta = typeof e["delta"] === "string" ? (e["delta"] as string) : "";
    if (e.type === "session.input_transcript.delta" && delta) {
      appendLive("user", delta);
      setStatus("listening");
      setMood("listening");
    } else if (e.type === "session.output_transcript.delta" && delta) {
      appendLive("student", delta);
      setStatus("speaking");
      setMood("curious");
    } else return;
    clearTimeout(quietTimer.current);
    quietTimer.current = setTimeout(() => {
      setStatus("idle");
      setMood((m) => (m === "listening" ? "thinking" : m));
    }, 1500);
  }
  const voice = useLiveVoice({
    url: `/api/live?topic=${encodeURIComponent(t.title)}&attempt=${attempt}&character=${ch.id}`,
    onEvent: onVoiceEvent,
  });
  const voiceOn = voice.status === "connecting" || voice.status === "connected";
  function toggleVoice() {
    if (voiceOn) {
      voice.stop();
      return;
    }
    voice.start();
  }

  useEffect(() => {
    const id = setTimeout(() => setStatus("idle"), 1800);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [paused]);

  const nextScripted = conversation.nextScriptedUserTurn(topic, attempt, turns.length);
  const finished = !nextScripted && turns.length > 1 && topic === "newtons-laws";

  async function send(userTurn: Turn) {
    setStatus("listening");
    setMood("listening");
    await wait(1400);
    const index = turns.length;
    setTurns((p) => [...p, userTurn]);
    setStatus("thinking");
    setMood("thinking");
    const reply = await conversation.reply(topic, attempt, index, userTurn.text);
    if (reply) {
      setTurns((p) => [...p, reply]);
      setMood(reply.mood ?? "curious");
    } else setMood("understanding");
    setStatus("speaking");
    await wait(1800);
    setStatus("idle");
  }

  async function end() {
    setEnding(true);
    if (voiceOn) voice.stop();
    const report = await assessment.assess(
      topic,
      attempt,
      turns,
      voice.conversationId ?? undefined,
    );
    saveAttempt(topic, attempt, { transcript: turns, report, durationSec: secs });
    navigate({ to: "/report/$topic", params: { topic }, search: { attempt } });
  }

  const statusLabel =
    voice.status === "connecting"
      ? "Opening voice portal…"
      : voice.status === "connected"
        ? voice.muted
          ? "Your microphone is muted — unmute below to talk"
          : voice.inputLevel > 0.03 || status === "listening"
            ? `${ch.name} is listening…`
            : status === "speaking"
              ? `${ch.name} is speaking`
              : "Your turn — just start explaining"
        : paused
          ? "Paused"
          : status === "listening"
            ? "Listening to you…"
            : status === "thinking"
              ? `${ch.name} is thinking…`
              : status === "speaking"
                ? `${ch.name} is speaking`
                : finished
                  ? `${ch.name} has no more questions — end the session`
                  : "Tap the mic to answer";
  const mm = String(Math.floor(secs / 60)).padStart(2, "0"),
    ss = String(secs % 60).padStart(2, "0");

  const latestStudent = [...turns].reverse().find((turn) => turn.speaker === "student");

  return (
    <div className="encounter-screen relative flex h-dvh flex-col overflow-hidden bg-encounter-bg text-encounter-text">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b-2 border-encounter-gold px-4 py-3">
        <Link
          to="/learn/$topic"
          params={{ topic }}
          className="flex items-center gap-2 font-display text-[8px] uppercase text-encounter-muted hover:text-encounter-text"
        >
          <X className="h-4 w-4" /> Leave quest
        </Link>
        <div className="hidden text-foreground sm:block">
          <StageIndicator current={attempt === 2 ? 3 : 1} />
        </div>
        <div className="flex items-center gap-3">
          {voice.status !== "connected" && <SimBadge />}
          <span className="font-display text-[9px] tabular-nums text-encounter-gold">
            {mm}:{ss}
          </span>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col">
        <EncounterScene
          character={ch}
          mood={mood}
          speaking={!paused && status === "speaking"}
          title={t.title}
          attempt={attempt}
        />

        <div className="encounter-console grid shrink-0 gap-3 border-t-4 border-encounter-gold p-3 sm:p-4 md:grid-cols-[minmax(0,1fr)_260px]">
          <section
            aria-label="Encounter dialogue"
            className="encounter-dialogue flex min-w-0 flex-col p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-[10px] leading-loose text-encounter-gold">
                {ch.name}
                <span className="ml-3 font-sans text-lg text-encounter-muted">{ch.title}</span>
              </p>
              <MessageSquare aria-hidden className="h-4 w-4 shrink-0 text-encounter-muted" />
            </div>
            <p
              className="encounter-line mt-3 min-h-0 flex-1 overflow-y-auto text-2xl leading-snug sm:text-3xl"
              aria-live="polite"
            >
              {latestStudent?.text || (voiceOn ? `${ch.name} is ready to listen…` : ch.greeting)}
            </p>
            <div className="mt-4 flex min-h-7 flex-col items-start gap-3 text-encounter-muted sm:flex-row sm:items-center">
              <Waveform
                active={!paused && (status === "listening" || status === "speaking")}
                tone={status === "listening" ? "accent" : "primary"}
              />
              <p className="text-lg leading-tight" role="status">
                {statusLabel}
              </p>
            </div>
            <form
              className="mt-4 flex min-w-0 gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const v = draft.trim();
                if (!v || busy) return;
                setDraft("");
                void send({ speaker: "user", text: v });
              }}
            >
              <input
                aria-label="Your explanation"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Your reply…"
                className="min-w-0 flex-1 rounded-none border-2 border-encounter-muted bg-encounter-bg px-3 py-2 text-xl text-encounter-text placeholder:text-encounter-muted"
              />
              <Btn
                type="submit"
                variant="accent"
                title="Send reply"
                aria-label="Send"
                disabled={busy || !draft.trim()}
                className="h-12 w-12 shrink-0 p-0"
              >
                <Send className="h-4 w-4" />
              </Btn>
            </form>
          </section>

          <section
            aria-label="Encounter actions"
            className="encounter-actions flex flex-col border-2 border-encounter-muted p-4"
          >
            <p className="mb-4 font-display text-[9px] uppercase leading-loose text-encounter-gold">
              Your move
            </p>
            <div className="grid grid-cols-1 gap-3">
              <Btn
                variant="accent"
                aria-label={voiceOn ? "End voice call" : `Talk to ${ch.name}`}
                onClick={toggleVoice}
                disabled={voice.status === "stopping" || ending}
                className="w-full px-3 py-3"
              >
                <ChevronRight className="h-4 w-4" />
                {voiceOn ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {voiceOn ? "End voice call" : `Talk to ${ch.name}`}
              </Btn>
              <div className="grid grid-cols-2 gap-2">
                <Btn
                  variant="outline"
                  title={paused ? "Resume encounter" : "Pause encounter"}
                  aria-label={paused ? "Resume" : "Pause"}
                  onClick={() => setPaused((p) => !p)}
                  className="px-3 py-3"
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  {paused ? "Resume" : "Pause"}
                </Btn>
                <Btn
                  variant="outline"
                  aria-label="End session"
                  onClick={end}
                  disabled={ending || turns.length < 2}
                  className="px-3 py-3"
                >
                  <Square className="h-4 w-4" />
                  {ending ? "Scoring…" : "Finish"}
                </Btn>
              </div>
              {!voiceOn && nextScripted && (
                <Btn
                  variant="ghost"
                  className="w-full px-2 py-2 text-encounter-muted hover:text-foreground"
                  disabled={busy || paused || status === "speaking"}
                  onClick={() => send(nextScripted)}
                >
                  <Sparkles className="h-4 w-4" /> Play next demo line
                </Btn>
              )}
              {voice.status === "connected" && (
                <Btn
                  variant="outline"
                  onClick={() => voice.setMuted(!voice.muted)}
                  className="px-3"
                >
                  {voice.muted ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  {voice.muted ? "Unmute my mic" : "Mute my mic"}
                </Btn>
              )}
            </div>
            <audio ref={voice.audioRef} className="sr-only" />
            {voiceOn && (
              <div className="mt-4">
                <p className="text-lg text-encounter-muted">
                  {voice.muted
                    ? "Microphone muted"
                    : voice.inputDetected
                      ? "Microphone picking up sound"
                      : "Waiting for microphone sound…"}
                </p>
                <div
                  className="mt-2 h-3 overflow-hidden border border-encounter-muted"
                  role="meter"
                  aria-label="Microphone input level"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(voice.inputLevel * 100)}
                >
                  <div
                    className="h-full bg-accent transition-[width] duration-100"
                    style={{
                      width: `${voice.inputLevel > 0 ? Math.max(4, voice.inputLevel * 100) : 0}%`,
                    }}
                  />
                </div>
                {voice.microphoneLabel && (
                  <p className="mt-1 truncate text-base text-encounter-muted">
                    Using: {voice.microphoneLabel}
                  </p>
                )}
                {!voice.muted && !voice.inputDetected && (
                  <p className="mt-2 text-base leading-tight text-encounter-muted">
                    If the bar stays still, check Chrome’s microphone permission and your computer’s
                    input device.
                  </p>
                )}
              </div>
            )}
            {voice.playbackBlocked && (
              <Btn variant="accent" className="mt-3 px-3" onClick={voice.resumePlayback}>
                <Volume2 className="h-4 w-4" /> Play {ch.name}'s voice
              </Btn>
            )}
            {voice.error && (
              <p
                role="alert"
                className="mt-3 border-2 border-destructive bg-card p-3 text-lg text-destructive"
              >
                {voice.error} Tap Talk to try again.
              </p>
            )}
            {finished && (
              <Btn variant="accent" onClick={end} disabled={ending} className="mt-3 px-3">
                {ending ? "Analysing…" : "See quest report"}
              </Btn>
            )}
          </section>
        </div>
      </main>

      {ending && <AnalysisLoading character={ch} lines={turns.length} />}
    </div>
  );
}
