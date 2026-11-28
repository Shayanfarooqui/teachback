import type { Report, Turn } from "@/data/demo";

export interface Attempt {
  transcript: Turn[];
  report?: Report;
  durationSec: number;
}
export interface TopicSession {
  topicId: string;
  attempts: Attempt[];
}
export type SessionState = Record<string, TopicSession>;

export function recordAttempt(
  state: SessionState,
  topicId: string,
  attemptNo: number,
  attempt: Attempt,
): SessionState {
  const existing = state[topicId] ?? { topicId, attempts: [] };
  const attempts = [...existing.attempts];
  attempts[attemptNo - 1] = attempt;
  return { ...state, [topicId]: { topicId, attempts: attempts.slice(0, attemptNo) } };
}

export function nextStep(session: TopicSession | undefined): "learn" | "review" | "progress" {
  const n = session?.attempts.filter((a) => a.report).length ?? 0;
  return n === 0 ? "learn" : n === 1 ? "review" : "progress";
}

export function bestScore(session: TopicSession | undefined): number | null {
  const scores =
    session?.attempts.map((a) => a.report?.overall).filter((s): s is number => s != null) ?? [];
  return scores.length ? Math.max(...scores) : null;
}

/** Clarity score needed to clear a stage and unlock the next one. */
export const PASS_SCORE = 70;
export type StageState = "cleared" | "open" | "locked";

/** Every stage is available; passing scores mark completion without gating access. */
export function stageStates(order: string[], state: SessionState): StageState[] {
  return order.map((id) => ((bestScore(state[id]) ?? 0) >= PASS_SCORE ? "cleared" : "open"));
}

/** Overworld walking: the stage index reached by one step in `dir`, never onto a locked stage. */
export function nextStop(states: StageState[], from: number, dir: 1 | -1): number {
  const to = from + dir;
  return to < 0 || to >= states.length || states[to] === "locked" ? from : to;
}
