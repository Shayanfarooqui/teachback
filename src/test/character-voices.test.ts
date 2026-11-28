import { afterEach, describe, expect, it, vi } from "vitest";
import { getLiveConfig, bindLiveConnection, type LiveSocket } from "@/lib/live-relay.server";
import { getCharacterForTopic } from "@/data/characters";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("character voice selection", () => {
  const voices = [
    { id: "pip", topic: "newtons-laws", voice: "marin" },
    { id: "bram", topic: "electricity", voice: "stone" },
    { id: "sylva", topic: "photosynthesis", voice: "willow" },
    { id: "orion", topic: "solar", voice: "vesper" },
  ];

  it.each(voices)("starts $id's call with $voice", async ({ id, topic, voice }) => {
    vi.stubEnv("LOVABLE_API_KEY", "test-only-key");
    expect(getCharacterForTopic(topic).id).toBe(id);
    const config = getLiveConfig({
      url: `http://localhost/api/live?character=${id}&voice=untrusted`,
    });
    expect(config.voice).toBe(voice);

    let browserMessage: ((data: unknown) => void) | undefined;
    let gatewayClosed: (() => void) | undefined;
    const send = vi.fn();
    const gateway: LiveSocket = {
      readyState: 1,
      send,
      close: vi.fn(),
      onMessage: () => {},
      onClose: (handler) => {
        gatewayClosed = handler;
      },
      onError: () => {},
    };
    const browser: LiveSocket = {
      ...gateway,
      send: vi.fn(),
      onMessage: (handler) => {
        browserMessage = handler;
      },
      onClose: () => {},
    };
    const tasks: Promise<unknown>[] = [];
    bindLiveConnection(
      browser,
      config,
      {
        waitUntil: (task) => {
          tasks.push(task);
        },
      },
      async () => gateway,
    );
    try {
      browserMessage?.(JSON.stringify({ type: "app.start", sdp: "test-offer" }));
      await Promise.all(tasks);
      expect(send).toHaveBeenCalledWith(expect.any(String));
      const payload: unknown = JSON.parse(String(send.mock.calls[0]?.[0]));
      expect(payload).toMatchObject({
        type: "session.start",
        session: { audio: { output: { voice } } },
      });
    } finally {
      gatewayClosed?.();
    }
  });

  it("uses Pip's voice for an unknown character", () => {
    vi.stubEnv("LOVABLE_API_KEY", "test-only-key");
    expect(getLiveConfig({ url: "http://localhost/api/live?character=unknown" }).voice).toBe(
      "marin",
    );
  });
});
