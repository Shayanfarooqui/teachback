import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { PartialOptions, VoiceConversation } from "@elevenlabs/react";
import { microphoneErrorMessage, useLiveVoice } from "@/hooks/use-live-voice";

const mocks = vi.hoisted(() => ({ startSession: vi.fn(), startLiveSession: vi.fn() }));
vi.mock("@elevenlabs/react", () => ({ Conversation: { startSession: mocks.startSession } }));
vi.mock("@/lib/live-session.functions", () => ({ startLiveSession: mocks.startLiveSession }));

let callbacks: PartialOptions | undefined;
let sdk: VoiceConversation;
let stopTrack: ReturnType<typeof vi.fn>;
let getUserMedia: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  callbacks = undefined;
  stopTrack = vi.fn();
  const track = { label: "Test microphone", stop: stopTrack };
  getUserMedia = vi
    .fn()
    .mockResolvedValue({ getTracks: () => [track], getAudioTracks: () => [track] });
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } });
  sdk = {
    type: "voice",
    getInputVolume: vi.fn(() => 0.5),
    setMicMuted: vi.fn(),
    endSession: vi.fn(async () => {
      callbacks?.onDisconnect?.({ reason: "user" });
    }),
  } as unknown as VoiceConversation;
  mocks.startLiveSession.mockResolvedValue({
    session: { conversationToken: "temporary-test-token", dynamicVariables: { name: "Pip" } },
  });
  mocks.startSession.mockImplementation(async (options: PartialOptions) => {
    callbacks = options;
    options.onConversationCreated?.(sdk);
    options.onConnect?.({ conversationId: "conv_test" });
    return sdk;
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("microphone startup errors", () => {
  it("explains how to recover when Chrome denies microphone permission", () => {
    expect(microphoneErrorMessage(new DOMException("Permission denied", "NotAllowedError"))).toBe(
      "Chrome blocked your microphone. Allow microphone access in the address bar, then try again.",
    );
  });

  it("explains how to recover when Chrome cannot find a microphone", () => {
    expect(microphoneErrorMessage(new DOMException("Device missing", "NotFoundError"))).toBe(
      "Chrome could not find a microphone. Connect one and check your computer's sound input settings.",
    );
  });

  it("preserves unexpected startup error details", () => {
    expect(microphoneErrorMessage(new Error("Voice network setup timed out"))).toBe(
      "Voice network setup timed out",
    );
  });
});

describe("ElevenLabs voice lifecycle", () => {
  it("recovers blocked SDK playback through the existing resume control", async () => {
    const { result } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
    });
    const audio = document.createElement("audio");
    audio.autoplay = true;
    Object.defineProperty(audio, "srcObject", { value: {} });
    const play = vi
      .fn()
      .mockRejectedValueOnce(new DOMException("Playback blocked", "NotAllowedError"))
      .mockResolvedValue(undefined);
    audio.play = play;
    try {
      await act(async () => {
        document.body.appendChild(audio);
      });
      expect(result.current.playbackBlocked).toBe(true);
      await act(async () => {
        result.current.resumePlayback();
      });
      expect(play).toHaveBeenCalledTimes(2);
      expect(result.current.playbackBlocked).toBe(false);
    } finally {
      audio.remove();
    }
  });

  it("closes cleanly on SDK startup failure without exposing provider details", async () => {
    mocks.startSession.mockRejectedValue(new Error("private-provider-url"));
    const { result } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
    });
    expect(result.current).toMatchObject({
      status: "closed",
      hasConnected: false,
      conversationId: null,
      finalized: false,
    });
    expect(result.current.error).toContain("Voice startup failed");
    expect(result.current.error).not.toContain("private-provider-url");
    expect(stopTrack).toHaveBeenCalledOnce();
  });

  it("ignores repeated Start clicks while a call is opening", async () => {
    const { result } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
      result.current.start();
    });
    expect(mocks.startLiveSession).toHaveBeenCalledOnce();
    expect(mocks.startSession).toHaveBeenCalledOnce();
  });

  it("connects using a temporary credential and forwards only allowed page parameters", async () => {
    const { result } = renderHook(() =>
      useLiveVoice({
        url: "/api/live?topic=Newton%27s%20Laws&attempt=2&character=pip&voice=evil&prompt=evil&agentId=evil",
      }),
    );
    await act(async () => {
      result.current.start();
    });
    expect(mocks.startLiveSession).toHaveBeenCalledWith({
      data: { topic: "Newton's Laws", attempt: 2, character: "pip" },
    });
    expect(mocks.startSession).toHaveBeenCalledWith(
      expect.objectContaining({
        conversationToken: "temporary-test-token",
        connectionType: "webrtc",
        dynamicVariables: { name: "Pip" },
      }),
    );
    expect(result.current).toMatchObject({
      status: "connected",
      hasConnected: true,
      conversationId: "conv_test",
      microphoneLabel: "Test microphone",
    });
    expect(stopTrack).toHaveBeenCalledOnce();
  });

  it("emits complete transcript messages once in the page's delta format", async () => {
    const onEvent = vi.fn();
    const { result } = renderHook(() => useLiveVoice({ onEvent }));
    await act(async () => {
      result.current.start();
    });
    const user = {
      role: "user",
      source: "user",
      event_id: 1,
      message: "A force is a push.",
    } as const;
    act(() => {
      callbacks?.onMessage?.(user);
      callbacks?.onMessage?.(user);
      callbacks?.onMessage?.({
        role: "agent",
        source: "ai",
        event_id: 1,
        message: "What about a pull?",
      });
    });
    expect(onEvent.mock.calls.map(([event]) => event)).toEqual([
      { type: "app.connected" },
      { type: "session.input_transcript.delta", delta: "A force is a push. " },
      { type: "session.output_transcript.delta", delta: "What about a pull? " },
    ]);
  });

  it("shows microphone feedback, mutes and retains the conversation ID after stopping", async () => {
    const { result } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
    });
    await waitFor(() => expect(result.current.inputDetected).toBe(true));
    expect(result.current.inputLevel).toBe(0.5);
    act(() => {
      result.current.setMuted(true);
    });
    expect(sdk.setMicMuted).toHaveBeenCalledWith(true);
    expect(result.current).toMatchObject({ muted: true, inputLevel: 0 });
    act(() => {
      result.current.setMuted(false);
    });
    expect(sdk.setMicMuted).toHaveBeenLastCalledWith(false);
    await act(async () => {
      result.current.stop();
    });
    expect(sdk.endSession).toHaveBeenCalled();
    expect(result.current).toMatchObject({
      status: "closed",
      conversationId: "conv_test",
      inputLevel: 0,
      finalized: true,
    });
  });

  it("keeps demo mode usable when settings are missing, without requesting the microphone", async () => {
    mocks.startLiveSession.mockResolvedValue({
      session: null,
      error: "Voice is not configured. Demo mode still works.",
    });
    const { result } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
    });
    expect(result.current).toMatchObject({
      status: "closed",
      error: "Voice is not configured. Demo mode still works.",
      conversationId: null,
    });
    expect(getUserMedia).not.toHaveBeenCalled();
    expect(mocks.startSession).not.toHaveBeenCalled();
  });

  it("reports blocked microphone permission without opening a call", async () => {
    getUserMedia.mockRejectedValue(new DOMException("Permission denied", "NotAllowedError"));
    const { result } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
    });
    expect(result.current.status).toBe("closed");
    expect(result.current.error).toContain("Chrome blocked your microphone");
    expect(mocks.startSession).not.toHaveBeenCalled();
  });

  it("does not open a call if stopped while credentials are loading", async () => {
    let resolve!: (value: unknown) => void;
    mocks.startLiveSession.mockReturnValue(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const { result } = renderHook(() => useLiveVoice());
    act(() => {
      result.current.start();
      result.current.stop();
    });
    await act(async () => {
      resolve({ session: { conversationToken: "temporary-test-token", dynamicVariables: {} } });
    });
    expect(result.current.status).toBe("closed");
    expect(mocks.startSession).not.toHaveBeenCalled();
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("closes a call that connects after Stop during SDK startup", async () => {
    let resolve!: (value: VoiceConversation) => void;
    mocks.startSession.mockImplementation((options: PartialOptions) => {
      callbacks = options;
      return new Promise((r) => {
        resolve = r;
      });
    });
    const { result } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
    });
    act(() => {
      result.current.stop();
    });
    await act(async () => {
      callbacks?.onConversationCreated?.(sdk);
      callbacks?.onConnect?.({ conversationId: "late_conversation" });
      resolve(sdk);
    });
    expect(sdk.endSession).toHaveBeenCalled();
    expect(result.current).toMatchObject({
      status: "closed",
      hasConnected: false,
      conversationId: null,
    });
  });

  it("releases a late microphone stream if stopped during the permission prompt", async () => {
    let resolve!: (value: unknown) => void;
    getUserMedia.mockReturnValue(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const { result } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
    });
    act(() => {
      result.current.stop();
    });
    await act(async () => {
      resolve({ getTracks: () => [{ stop: stopTrack }], getAudioTracks: () => [] });
    });
    expect(stopTrack).toHaveBeenCalledOnce();
    expect(result.current.status).toBe("closed");
    expect(mocks.startSession).not.toHaveBeenCalled();
  });

  it("ends the SDK call when leaving the page", async () => {
    const { result, unmount } = renderHook(() => useLiveVoice());
    await act(async () => {
      result.current.start();
    });
    unmount();
    expect(sdk.endSession).toHaveBeenCalled();
  });

  it("allows a fresh retry after a network disconnect and ignores old callbacks", async () => {
    const onEvent = vi.fn();
    const { result } = renderHook(() => useLiveVoice({ onEvent }));
    await act(async () => {
      result.current.start();
    });
    const old = callbacks!;
    act(() => {
      old.onDisconnect?.({ reason: "error", message: "private-url", context: { type: "close" } });
    });
    expect(result.current.status).toBe("closed");
    expect(result.current.error).not.toContain("private-url");
    await act(async () => {
      result.current.start();
    });
    expect(result.current.status).toBe("connected");
    onEvent.mockClear();
    act(() => {
      old.onMessage?.({ role: "user", source: "user", event_id: 99, message: "stale" });
    });
    expect(onEvent).not.toHaveBeenCalled();
  });
});
