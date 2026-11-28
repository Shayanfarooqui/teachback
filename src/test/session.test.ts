import { describe, expect, it } from "vitest";
import { REPORT_1, REPORT_2 } from "@/data/demo";
import { mockAssessment } from "@/services/mock";
import { nextStep, recordAttempt } from "@/lib/session";

describe("demo learning cycle", () => {
  it("first Newton attempt scores 48%", async () => {
    expect((await mockAssessment.assess("newtons-laws", 1, [])).overall).toBe(48);
  });
  it("second Newton attempt scores 91%", async () => {
    expect((await mockAssessment.assess("newtons-laws", 2, [])).overall).toBe(91);
  });
  it("moves learn → review → progress as attempts are saved", () => {
    let s = {};
    expect(nextStep(undefined)).toBe("learn");
    s = recordAttempt(s, "newtons-laws", 1, { transcript: [], report: REPORT_1, durationSec: 1 });
    expect(nextStep((s as never)["newtons-laws"])).toBe("review");
    s = recordAttempt(s, "newtons-laws", 2, { transcript: [], report: REPORT_2, durationSec: 1 });
    expect(nextStep((s as never)["newtons-laws"])).toBe("progress");
  });
});

import { stageStates } from "@/lib/session";
import { TOPICS } from "@/data/topics";
describe("unlocked overworld stages", () => {
  const rep = (overall: number) => ({
    transcript: [],
    durationSec: 1,
    report: { overall } as never,
  });
  it("all six map stages are open without prior attempts", () => {
    expect(
      stageStates(
        TOPICS.map((topic) => topic.id),
        {},
      ),
    ).toEqual(["open", "open", "open", "open", "open", "open"]);
  });
  it("a low score leaves every stage available", () => {
    expect(stageStates(["a", "b"], { a: { topicId: "a", attempts: [rep(48)] } })).toEqual([
      "open",
      "open",
    ]);
  });
  it("clearing a stage preserves completion and access to every other stage", () => {
    expect(
      stageStates(["a", "b", "c"], { a: { topicId: "a", attempts: [rep(48), rep(91)] } }),
    ).toEqual(["cleared", "open", "open"]);
  });
});

import { nextStop as stepStop } from "@/lib/session";
describe("nextStop", () => {
  it("walks to open neighbours but not onto locked stages or off the map", () => {
    const s = ["cleared", "open", "locked"] as const;
    expect(stepStop([...s], 0, 1)).toBe(1);
    expect(stepStop([...s], 1, 1)).toBe(1);
    expect(stepStop([...s], 0, -1)).toBe(0);
  });
});
