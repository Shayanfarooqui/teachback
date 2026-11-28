import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createLiveSession,
  getLiveConfig,
  handleLiveRequest,
  validateLiveUpgrade,
} from "@/lib/live-relay.server";
import { getCharacter, getCharacterForTopic } from "@/data/characters";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const characters = [
  { id: "pip", topic: "newtons-laws", variable: "ELEVENLABS_AGENT_PIP" },
  { id: "bram", topic: "electricity", variable: "ELEVENLABS_AGENT_BRAM" },
  { id: "sylva", topic: "photosynthesis", variable: "ELEVENLABS_AGENT_SYLVA" },
  { id: "orion", topic: "solar", variable: "ELEVENLABS_AGENT_ORION" },
];

describe("ElevenLabs character sessions", () => {
  it.each(characters)(
    "selects $id's server-configured agent and ignores browser overrides",
    async ({ id, topic, variable }) => {
      vi.stubEnv("ELEVENLABS_API_KEY", "test-only-api-key");
      vi.stubEnv(variable, `agent_test_${id}`);
      const fetch = vi
        .fn()
        .mockResolvedValue(new Response(JSON.stringify({ token: "temporary-test-token" })));
      vi.stubGlobal("fetch", fetch);
      expect(getCharacterForTopic(topic).id).toBe(id);
      const config = getLiveConfig({
        url: `http://localhost/api/live?character=${id}&topic=Science&voice=evil&agentId=evil&prompt=evil&name=evil`,
      });
      expect(config.agentId).toBe(`agent_test_${id}`);
      expect(config.dynamicVariables).toMatchObject({
        name: getCharacter(id).name,
        topic: "Science",
        opening: getCharacter(id).greeting,
      });
      expect(config).not.toHaveProperty("voice");
      expect(config).not.toHaveProperty("prompt");
      const result = await createLiveSession({
        topic: "Science",
        attempt: 1,
        character: id,
        ...{ agentId: "evil", voice: "evil", prompt: "evil" },
      });
      const [url, init] = fetch.mock.calls[0]!;
      expect(url.searchParams.get("agent_id")).toBe(`agent_test_${id}`);
      expect(url.origin).toBe("https://api.elevenlabs.io");
      expect(init.headers).toEqual({ "xi-api-key": "test-only-api-key" });
      expect(result).toEqual({
        session: {
          conversationToken: "temporary-test-token",
          dynamicVariables: config.dynamicVariables,
        },
      });
      expect(JSON.stringify(result)).not.toContain("test-only-api-key");
    },
  );

  it("uses the rematch greeting only on attempt two", () => {
    vi.stubEnv("ELEVENLABS_AGENT_PIP", "agent_test_pip");
    const first = getLiveConfig({ url: "/?character=pip&attempt=1" });
    const second = getLiveConfig({ url: "/?character=pip&attempt=2" });
    expect(first.dynamicVariables["attempt_note"]).toBe("");
    expect(second.dynamicVariables["attempt_note"]).toContain("second lesson");
    expect(second.dynamicVariables["opening"]).toBe(getCharacter("pip").rematchGreeting);
  });

  it("defaults unknown characters to Pip without accepting an arbitrary agent", () => {
    vi.stubEnv("ELEVENLABS_AGENT_PIP", "agent_test_pip");
    expect(getLiveConfig({ url: "/?character=unknown&agent_id=evil" }).agentId).toBe(
      "agent_test_pip",
    );
  });

  it("keeps demo mode available when the key or selected agent is missing", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubEnv("ELEVENLABS_API_KEY", "");
    expect(
      await createLiveSession({ topic: "Science", attempt: 1, character: "pip" }),
    ).toMatchObject({ session: null, error: expect.stringContaining("Demo mode still works") });
    vi.stubEnv("ELEVENLABS_API_KEY", "test-only-api-key");
    vi.stubEnv("ELEVENLABS_AGENT_PIP", "");
    expect(
      await createLiveSession({ topic: "Science", attempt: 1, character: "pip" }),
    ).toMatchObject({ session: null, error: expect.stringContaining("ELEVENLABS_AGENT_PIP") });
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([401, 403, 404, 429, 500])(
    "handles provider HTTP %i without disclosing response details",
    async (status) => {
      vi.stubEnv("ELEVENLABS_API_KEY", "test-only-api-key");
      vi.stubEnv("ELEVENLABS_AGENT_PIP", "agent_test_pip");
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response("private-provider-details", { status })),
      );
      const result = await createLiveSession({ topic: "Science", attempt: 1, character: "pip" });
      expect(result.session).toBeNull();
      expect(result.error).toBeTruthy();
      expect(JSON.stringify(result)).not.toContain("private-provider-details");
    },
  );

  it.each([{}, { token: 42 }, { token: "" }, null])(
    "rejects malformed credentials: %j",
    async (body) => {
      vi.stubEnv("ELEVENLABS_API_KEY", "test-only-api-key");
      vi.stubEnv("ELEVENLABS_AGENT_PIP", "agent_test_pip");
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body))));
      expect(
        (await createLiveSession({ topic: "Science", attempt: 1, character: "pip" })).session,
      ).toBeNull();
    },
  );

  it("handles network failures without returning secret exception text", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "test-only-api-key");
    vi.stubEnv("ELEVENLABS_AGENT_PIP", "agent_test_pip");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("secret-provider-url")));
    expect(await createLiveSession({ topic: "Science", attempt: 1, character: "pip" })).toEqual({
      session: null,
      error: "Could not reach ElevenLabs. Check your connection and retry.",
    });
  });

  it("retires the old voice endpoint until platform cleanup removes it", () => {
    const request = new Request("http://localhost/api/live");
    expect(handleLiveRequest(request).status).toBe(410);
    expect(validateLiveUpgrade(request).status).toBe(410);
  });
});
