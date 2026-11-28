import type { TrainingStep } from "@/data/training";

export const CART_DEMO = { force: 60, lightMass: 30, heavyMass: 60 };

export function checkpointPassed(step: TrainingStep, choice: number | null): boolean {
  return choice !== null && choice === step.correct;
}

export function trainingComplete(steps: TrainingStep[], cleared: number[]): boolean {
  return steps.length > 0 && steps.every((_, index) => cleared.includes(index));
}
