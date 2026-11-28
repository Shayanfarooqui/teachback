import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analysisToReport, assessConversation } from "@/lib/assess.functions";

const agentId = "agent_test_pip";
const conversationId = "conv_test123";

beforeEach(() => {
  vi.stubEnv("ELEVENLABS_AGENT_PIP", agentId);
  vi.stubEnv("ELEVENLABS_AGENT_BRAM", "");
  vi.stubEnv("ELEVENLABS_AGENT_SYLVA", "");
  vi.stubEnv("ELEVENLABS_AGENT_ORION", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const concepts = [
  { id: "foundation", label: "Foundation", mastery: "understood" },
  { id: "second", label: "Second", mastery: "partial" },
  { id: "third", label: "Third", mastery: "missing" },
  { id: "fourth", label: "Fourth", mastery: "understood" },
  { id: "fifth", label: "Fifth", mastery: "partial" },
  { id: "sixth", label: "Sixth", mastery: "missing" },
];

const values: Record<string, unknown> = {
  overall: 84.6,
  accuracy: 105,
  clarity: -4,
  depth: 72.4,
  examples: 49.5,
  explained: JSON.stringify(["Clear definition"]),
  missing: JSON.stringify(["One detail"]),
  misconceptions: JSON.stringify([]),
  struggles: JSON.stringify([{ quote: "I am not sure", note: "Try naming both objects." }]),
  recommendations: JSON.stringify(["Add an example"]),
  concepts: JSON.stringify(concepts),
};

const analysis = {
  dataCollectionResults: Object.fromEntries(
    Object.entries(values).map(([name, value]) => [name, { name, value, rationale: "test" }]),
  ),
};

function analysisWith(overrides: Record<string, unknown>) {
  return {
    dataCollectionResults: Object.fromEntries(
      Object.entries({ ...values, ...overrides }).map(([name, value]) => [name, { name, value }]),
    ),
  };
}

describe("ElevenLabs assessment mapping", () => {
  it.each([undefined, null, "", "   ", "[]", []])(
    "turns an empty list field %j into []",
    (value) => {
      const report = analysisToReport(
        analysisWith({
          explained: value,
          missing: value,
          misconceptions: value,
          struggles: value,
          recommendations: value,
          concepts: value,
        }),
      );
      expect(report.explained).toEqual([]);
      expect(report.missing).toEqual([]);
      expect(report.misconceptions).toEqual([]);
      expect(report.struggles).toEqual([]);
      expect(report.recommendations).toEqual([]);
      expect(report.concepts).toEqual([]);
      expect(report.edges).toEqual([]);
    },
  );

  it("treats absent list fields as empty arrays", () => {
    const scoresOnly = {
      dataCollectionResults: Object.fromEntries(
        Object.entries(analysis.dataCollectionResults).filter(([name]) =>
          ["overall", "accuracy", "clarity", "depth", "examples"].includes(name),
        ),
      ),
    };
    expect(analysisToReport(scoresOnly)).toMatchObject({
      overall: 85,
      explained: [],
      missing: [],
      misconceptions: [],
      struggles: [],
      recommendations: [],
      concepts: [],
      edges: [],
    });
  });

  it("accepts numeric score strings and clamps and rounds them", () => {
    const report = analysisToReport(
      analysisWith({
        overall: "72",
        accuracy: "105",
        clarity: "-4",
        depth: "72.4",
        examples: "49.5",
      }),
    );
    expect(report.overall).toBe(72);
    expect(report.categories).toEqual({ accuracy: 100, clarity: 0, depth: 72, examples: 50 });
  });

  it.each(["", " ", "not a score", "Infinity", null, false])(
    "rejects an invalid score %j",
    (value) => {
      expect(() => analysisToReport(analysisWith({ overall: value }))).toThrow();
    },
  );

  it("reads JSON lists wrapped in markdown fences", () => {
    const report = analysisToReport(
      analysisWith({
        explained: '\n```json\n["Clear definition"]\n```\n',
        struggles: '```json\n[{"quote":"I am not sure","note":"Name both objects."}]\n```',
        concepts: "```json\n" + JSON.stringify(concepts) + "\n```",
      }),
    );
    expect(report.explained).toEqual(["Clear definition"]);
    expect(report.struggles).toEqual([{ quote: "I am not sure", note: "Name both objects." }]);
    expect(report.concepts).toHaveLength(6);
  });

  it("maps five concepts to five nodes and edges only between existing nodes", () => {
    const report = analysisToReport(
      analysisWith({ concepts: JSON.stringify(concepts.slice(0, 5)) }),
    );
    expect(report.concepts).toHaveLength(5);
    expect(report.edges).toEqual([
      ["foundation", "second"],
      ["foundation", "third"],
      ["second", "fourth"],
      ["third", "fifth"],
    ]);
    const ids = new Set(report.concepts.map((c) => c.id));
    expect(report.edges.every(([from, to]) => ids.has(from) && ids.has(to))).toBe(true);
  });

  it("falls back when overall is missing", async () => {
    const { overall: _overall, ...fields } = analysis.dataCollectionResults;
    const result = await assessConversation(conversationId, {
      getConversation: async () => ({
        agentId,
        status: "done",
        analysis: { dataCollectionResults: fields },
      }),
    });
    expect(result).toEqual({
      report: null,
      error: "ElevenLabs returned invalid analysis — showing a sample report.",
    });
  });

  it.each([
    "../conversation",
    "conv_test/other",
    "conv_test?query=1",
    "not-a-conversation",
    " conv_test",
    "conv_",
    "conv_" + "x".repeat(129),
  ])("rejects malformed conversation ID %j before calling ElevenLabs", async (id) => {
    const getConversation = vi.fn();
    const result = await assessConversation(id, { getConversation });
    expect(result).toEqual({
      report: null,
      error: "ElevenLabs analysis unavailable — showing a sample report.",
    });
    expect(getConversation).not.toHaveBeenCalled();
  });

  it("falls back for a conversation from an unknown agent", async () => {
    const getConversation = vi
      .fn()
      .mockResolvedValue({ agentId: "agent_unknown", status: "done", analysis });
    const result = await assessConversation(conversationId, { getConversation });
    expect(result).toEqual({
      report: null,
      error: "ElevenLabs analysis unavailable — showing a sample report.",
    });
    expect(getConversation).toHaveBeenCalledOnce();
  });

  it("does not request analysis when no agents or keys are configured", async () => {
    vi.stubEnv("ELEVENLABS_AGENT_PIP", "");
    vi.stubEnv("ELEVENLABS_API_KEY", "");
    const getConversation = vi.fn();
    const result = await assessConversation(conversationId, { getConversation });
    expect(result.report).toBeNull();
    expect(result.error).toBe("ElevenLabs analysis unavailable — showing a sample report.");
    expect(getConversation).not.toHaveBeenCalled();
  });

  it("keeps malformed list contents on the error fallback", async () => {
    const result = await assessConversation(conversationId, {
      getConversation: async () => ({
        agentId,
        status: "done",
        analysis: analysisWith({ explained: "not JSON" }),
      }),
    });
    expect(result).toEqual({
      report: null,
      error: "ElevenLabs returned invalid analysis — showing a sample report.",
    });
  });

  it("maps analysis fields into the stable Report shape", () => {
    const report = analysisToReport(analysis);
    expect(report.overall).toBe(85);
    expect(report.explained).toEqual(["Clear definition"]);
    expect(report.struggles).toEqual([
      { quote: "I am not sure", note: "Try naming both objects." },
    ]);
    expect(report.concepts).toHaveLength(6);
  });

  it("clamps and rounds every score", () => {
    const report = analysisToReport(analysis);
    expect(report.categories).toEqual({ accuracy: 100, clarity: 0, depth: 72, examples: 50 });
  });

  it("applies the fixed concept layout and edges", () => {
    const report = analysisToReport(analysis);
    expect(report.concepts.map(({ x, y }) => [x, y])).toEqual([
      [50, 14],
      [20, 42],
      [80, 42],
      [20, 78],
      [80, 78],
      [50, 92],
    ]);
    expect(report.edges).toEqual([
      ["foundation", "second"],
      ["foundation", "third"],
      ["second", "fourth"],
      ["third", "fifth"],
      ["fourth", "sixth"],
      ["fifth", "sixth"],
    ]);
  });

  it("keeps concept IDs unique when analysis returns duplicates", () => {
    const duplicateConcepts = concepts.map((concept, index) => ({
      ...concept,
      id: index < 2 ? "c1" : concept.id,
    }));
    const duplicateAnalysis = {
      dataCollectionResults: {
        ...analysis.dataCollectionResults,
        concepts: { name: "concepts", value: JSON.stringify(duplicateConcepts) },
      },
    };
    const ids = analysisToReport(duplicateAnalysis).concepts.map(({ id }) => id);
    expect(ids).toEqual(["c1", "c1-1", "third", "fourth", "fifth", "sixth"]);
    expect(new Set(ids)).toHaveLength(6);
  });

  it("falls back immediately when there is no conversation ID", async () => {
    const getConversation = vi.fn();
    const result = await assessConversation(undefined, { getConversation });
    expect(result.report).toBeNull();
    expect(result.error).toContain("sample report");
    expect(getConversation).not.toHaveBeenCalled();
  });

  it("falls back when a completed conversation has malformed analysis", async () => {
    const result = await assessConversation(conversationId, {
      getConversation: async () => ({
        agentId,
        status: "done",
        analysis: { dataCollectionResults: {} },
      }),
    });
    expect(result.report).toBeNull();
    expect(result.error).toContain("invalid analysis");
  });

  it("polls until post-call analysis is ready", async () => {
    const getConversation = vi
      .fn()
      .mockResolvedValueOnce({ agentId, status: "processing" })
      .mockResolvedValueOnce({ agentId, status: "done", analysis });
    const result = await assessConversation(conversationId, {
      getConversation,
      wait: async () => undefined,
    });
    expect(getConversation).toHaveBeenCalledTimes(2);
    expect(result.report?.overall).toBe(85);
  });

  it("passes the remaining timeout to every conversation request", async () => {
    const getConversation = vi.fn(async (_conversationId: string, timeoutMs: number) => {
      expect(timeoutMs).toBeGreaterThan(0);
      expect(timeoutMs).toBeLessThanOrEqual(30_000);
      return { agentId, status: "done", analysis };
    });
    const result = await assessConversation(conversationId, { getConversation });
    expect(result.report?.overall).toBe(85);
    expect(getConversation).toHaveBeenCalledTimes(1);
  });
});
