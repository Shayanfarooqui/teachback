import type { Report, Turn } from "@/data/demo";

/** Voice/text conversation with the AI student. Mock now; ElevenLabs adapter later. */
export interface ConversationService {
  readonly mode: "simulated" | "live";
  /** Opening line(s) for an attempt. */
  start(topicId: string, attempt: number): Turn[];
  /** Next scripted user line for demo playback, or null when the script is finished. */
  nextScriptedUserTurn(topicId: string, attempt: number, index: number): Turn | null;
  /** Student reply to a user turn. */
  reply(topicId: string, attempt: number, index: number, userText: string): Promise<Turn | null>;
}

/** Scores a transcript. Mock now; FastAPI backend later. */
export interface AssessmentService {
  readonly mode: "simulated" | "live";
  assess(
    topicId: string,
    attempt: number,
    transcript: Turn[],
    conversationId?: string,
  ): Promise<Report>;
}
