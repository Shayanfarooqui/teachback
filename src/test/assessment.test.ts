import { describe, expect, it, vi } from "vitest";
import { analysisToReport, assessConversation } from "@/lib/assess.functions";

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

describe("ElevenLabs assessment mapping", () => {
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
    const result = await assessConversation("conv-1", {
      getConversation: async () => ({ status: "done", analysis: { dataCollectionResults: {} } }),
    });
    expect(result.report).toBeNull();
    expect(result.error).toContain("invalid analysis");
  });

  it("polls until post-call analysis is ready", async () => {
    const getConversation = vi
      .fn()
      .mockResolvedValueOnce({ status: "processing" })
      .mockResolvedValueOnce({ status: "done", analysis });
    const result = await assessConversation("conv-1", {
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
      return { status: "done", analysis };
    });
    const result = await assessConversation("conv-1", { getConversation });
    expect(result.report?.overall).toBe(85);
    expect(getConversation).toHaveBeenCalledTimes(1);
  });
});
