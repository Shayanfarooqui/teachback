import { useCallback, useEffect, useRef, useState } from "react";

import { Conversation, type VoiceConversation } from "@elevenlabs/react";
import { startLiveSession } from "@/lib/live-session.functions";

export type LiveEvent = {
  type: string;
  reason?: string;
  error?: { message?: string };
  usage?: { seconds?: number };
  finalized?: boolean;
  transport?: { type?: string; sdp?: string };
  [key: string]: unknown;
};

type LiveState = {
  status: "idle" | "connecting" | "connected" | "stopping" | "closed";
  error: string | null;
  conversationId: string | null;
  hasConnected: boolean;
  finalized: boolean | null;
  muted: boolean;
  playbackBlocked: boolean;
  microphoneLabel: string | null;
  inputLevel: number;
  inputDetected: boolean;
};

const initialState: LiveState = {
  status: "idle",
  error: null,
  conversationId: null,
  hasConnected: false,
  finalized: null,
  muted: false,
  playbackBlocked: false,
  microphoneLabel: null,
  inputLevel: 0,
  inputDetected: false,
};

export function microphoneErrorMessage(error: unknown) {
  if (!(error instanceof DOMException)) {
    return error instanceof Error && error.message ? error.message : "Microphone startup failed";
  }
  const messages: Record<string, string> = {
    NotAllowedError:
      "Chrome blocked your microphone. Allow microphone access in the address bar, then try again.",
    PermissionDeniedError:
      "Chrome blocked your microphone. Allow microphone access in the address bar, then try again.",
    NotFoundError:
      "Chrome could not find a microphone. Connect one and check your computer's sound input settings.",
    DevicesNotFoundError:
      "Chrome could not find a microphone. Connect one and check your computer's sound input settings.",
    NotReadableError:
      "Chrome could not read your microphone. Close other apps using it, then try again.",
    AbortError:
      "Chrome could not start your microphone. Close other apps using it, then try again.",
    OverconstrainedError:
      "The selected microphone is unavailable. Choose another input in Chrome and try again.",
    SecurityError:
      "Microphone access is unavailable on this connection. Open the secure app address and try again.",
  };
  return messages[error.name] ?? `Microphone startup failed: ${error.message || error.name}`;
}

export function useLiveVoice(
  options: {
    url?: string;
    onEvent?: (event: LiveEvent) => void | Promise<void>;
  } = {},
) {
  // Kept for the existing page contract; the SDK owns its playback elements.
  const audioRef = useRef<HTMLAudioElement>(null);
  const controller = useRef<ReturnType<typeof createLiveVoice> | null>(null);
  const mounted = useRef(false);
  const latest = useRef(options);
  const [call, setCall] = useState(initialState);

  useEffect(() => {
    latest.current = options;
  });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const voice = controller.current;
      controller.current = null;
      voice?.stop();
    };
  }, []);

  const start = useCallback(() => {
    if (!mounted.current || controller.current) return;
    const voice = createLiveVoice({
      url: latest.current.url ?? "/api/live",
      update(update) {
        if (mounted.current && controller.current === voice) {
          setCall((previous) => ({ ...previous, ...update }));
        }
      },
      onEvent(event) {
        if (!mounted.current || controller.current !== voice) return;
        try {
          void Promise.resolve(latest.current.onEvent?.(event)).catch(() => {
            console.error("Voice screen could not process a conversation update");
          });
        } catch {
          console.error("Voice screen could not process a conversation update");
        }
      },
      onClosed() {
        if (controller.current === voice) controller.current = null;
      },
    });
    controller.current = voice;
    setCall({ ...initialState, status: "connecting" });
    void voice.start();
  }, []);
  const stop = useCallback(() => {
    controller.current?.stop();
  }, []);
  const setMuted = useCallback((muted: boolean) => {
    controller.current?.setMuted(muted);
  }, []);
  const resumePlayback = useCallback(() => {
    void controller.current?.resumePlayback();
  }, []);
  return { ...call, audioRef, start, stop, setMuted, resumePlayback };
}

function createLiveVoice(options: {
  url: string;
  update: (state: Partial<LiveState>) => void;
  onEvent: (event: LiveEvent) => void;
  onClosed: () => void;
}) {
  let state: "starting" | "active" | "stopping" | "closed" = "starting";
  let session: VoiceConversation | undefined;
  let starting = true;
  let connected = false;
  let failed = false;
  let muted = false;
  let inputDetected = false;
  let monitor: ReturnType<typeof setInterval> | undefined;
  const audioElements = new Set<HTMLAudioElement>();
  const received = new Set<string>();
  let audioObserver: MutationObserver | undefined;

  function isActive() {
    return state === "active";
  }

  function release() {
    if (state === "closed") return;
    state = "closed";
    clearInterval(monitor);
    audioObserver?.disconnect();
    audioElements.clear();
    window.removeEventListener("pagehide", stop);
    options.update({
      status: "closed",
      muted: false,
      playbackBlocked: false,
      microphoneLabel: null,
      inputLevel: 0,
      inputDetected: false,
      finalized: connected && !failed,
    });
    options.onEvent({ type: "app.closed", finalized: connected && !failed });
    options.onClosed();
  }

  async function endSession() {
    try {
      await session?.endSession();
    } catch {
      failed = true;
      options.update({
        error: "Could not finish closing the voice call. Reload the page before retrying.",
      });
    } finally {
      if (!starting) release();
    }
  }

  function stop() {
    if (state === "closed" || state === "stopping") return;
    state = "stopping";
    clearInterval(monitor);
    options.update({ status: "stopping", playbackBlocked: false, inputLevel: 0 });
    options.onEvent({ type: "app.stopping" });
    void endSession();
  }

  function fail(message: string) {
    if (state === "closed" || state === "stopping") return;
    failed = true;
    options.update({ error: message });
    options.onEvent({ type: "app.error", error: { message } });
    stop();
  }

  async function resumePlayback() {
    if (state !== "active") return;
    try {
      await Promise.all([...audioElements].map((element) => element.play()));
      if (state === "active") options.update({ playbackBlocked: false });
    } catch {
      if (state === "active") options.update({ playbackBlocked: true });
    }
  }

  function setMuted(value: boolean) {
    if (state !== "active" || !session) return;
    try {
      session.setMicMuted(value);
      muted = value;
      options.update({ muted, ...(muted ? { inputLevel: 0 } : {}) });
    } catch {
      fail("Could not change the microphone state. End the call and retry.");
    }
  }

  async function start() {
    window.addEventListener("pagehide", stop);
    try {
      const query = new URL(options.url, window.location.href).searchParams;
      const character = query.get("character") ?? "pip";
      // Forward only the existing page's topic, attempt and character. Never
      // forward caller-supplied agent IDs, voice IDs, prompts or SDK overrides.
      const result = await startLiveSession({
        data: {
          topic: (query.get("topic") ?? "").slice(0, 120),
          attempt: query.get("attempt") === "2" ? 2 : 1,
          character,
        },
      });
      if (state !== "starting") return;
      if (!result.session) {
        fail(result.error);
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        fail(
          "Microphone access is unavailable. Open the app on localhost or HTTPS in a supported browser.",
        );
        return;
      }
      // Check permission and get a friendly device label. Stop this preliminary
      // stream immediately; ElevenLabs owns the actual call's microphone.
      const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
      const label = microphone.getAudioTracks()[0]?.label || "Default microphone";
      microphone.getTracks().forEach((track) => track.stop());
      if (state !== "starting") return;
      options.update({ microphoneLabel: label });

      // In the locked SDK, WebRTC playback elements are added directly to body.
      // Track just those new elements to retain the page's autoplay-retry button.
      audioObserver = new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (node instanceof HTMLAudioElement && node.autoplay && node.srcObject) {
              audioElements.add(node);
              void node.play().catch(() => {
                if (state === "active" || state === "starting")
                  options.update({ playbackBlocked: true });
              });
            }
          }
        }
      });
      audioObserver.observe(document.body, { childList: true });

      session = await Conversation.startSession({
        conversationToken: result.session.conversationToken,
        dynamicVariables: result.session.dynamicVariables,
        connectionType: "webrtc",
        textOnly: false,
        onConversationCreated(conversation) {
          if (conversation.type === "voice") session = conversation;
        },
        onConnect({ conversationId }) {
          if (state !== "starting") return;
          connected = true;
          state = "active";
          options.update({ status: "connected", hasConnected: true, conversationId });
          options.onEvent({ type: "app.connected" });
        },
        onMessage({ message, role, event_id }) {
          if (state !== "active" || !message.trim()) return;
          const id = `${role}:${event_id}`;
          if (received.has(id)) return;
          received.add(id);
          // The SDK emits whole utterances, while the existing screen appends
          // deltas. Send each utterance once, with a separator for adjacent turns.
          options.onEvent({
            type:
              role === "user"
                ? "session.input_transcript.delta"
                : "session.output_transcript.delta",
            delta: `${message.trim()} `,
          });
        },
        onDisconnect(details) {
          if (details.reason === "error") {
            failed = true;
            options.update({ error: "Voice connection was lost. Start a new call to retry." });
          }
          if (!starting) release();
          else state = "stopping";
        },
        onError() {
          fail(
            "ElevenLabs could not continue the call. Check your connection and agent configuration, then retry.",
          );
        },
      });
      if (!isActive()) {
        await endSession();
        return;
      }
      monitor = setInterval(() => {
        if (state !== "active" || !session) return;
        let inputLevel = 0;
        try {
          inputLevel = muted ? 0 : session.getInputVolume();
        } catch {
          // An unavailable visual meter must not terminate an otherwise live call.
        }
        inputLevel = Number.isFinite(inputLevel) ? Math.max(0, Math.min(1, inputLevel)) : 0;
        inputDetected ||= inputLevel >= 0.03;
        options.update({ inputLevel, inputDetected });
      }, 100);
    } catch (error) {
      fail(
        error instanceof DOMException
          ? microphoneErrorMessage(error)
          : "Voice startup failed. Check your connection and ElevenLabs settings, then retry.",
      );
    } finally {
      starting = false;
      if (state !== "active") await endSession();
    }
  }
  return { start, stop, setMuted, resumePlayback };
}
