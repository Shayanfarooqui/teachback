import { describe, expect, it } from "vitest";
import { getTraining, NEWTON_TRAINING } from "@/data/training";
import { CART_DEMO, checkpointPassed, trainingComplete } from "@/lib/training";

describe("training checkpoints", () => {
  it("applies 60 N to 30 kg and 60 kg carts for accelerations of 2 and 1 m/s²", () => {
    expect(CART_DEMO.force).toBe(60);
    expect(CART_DEMO.force / CART_DEMO.lightMass).toBe(2);
    expect(CART_DEMO.force / CART_DEMO.heavyMass).toBe(1);
  });
  it("requires the correct answer before clearing a checkpoint", () => {
    const step = NEWTON_TRAINING[0];
    if (!step) throw new Error("Missing inertia checkpoint");
    expect(checkpointPassed(step, null)).toBe(false);
    expect(checkpointPassed(step, 0)).toBe(false);
    expect(checkpointPassed(step, 1)).toBe(true);
  });
  it("requires all five Newton stages before the teaching encounter", () => {
    expect(NEWTON_TRAINING).toHaveLength(5);
    expect(trainingComplete(NEWTON_TRAINING, [0, 1, 2, 3])).toBe(false);
    expect(trainingComplete(NEWTON_TRAINING, [0, 1, 2, 3, 4])).toBe(true);
  });
  it("keeps third-law forces equal at 50 N", () => {
    const step = NEWTON_TRAINING[2];
    if (!step) throw new Error("Missing force checkpoint");
    expect(step.choices[step.correct]).toBe("50 N in the opposite direction");
    expect(checkpointPassed(step, 2)).toBe(false);
  });
  it("provides valid checkpoints for every world-map topic", () => {
    for (const topic of [
      "newtons-laws",
      "photosynthesis",
      "electricity",
      "greenhouse",
      "energy",
      "solar",
    ]) {
      const steps = getTraining(topic, topic);
      expect(steps.length).toBeGreaterThan(0);
      for (const step of steps) expect(step.choices[step.correct]).toBeDefined();
    }
  });
});
