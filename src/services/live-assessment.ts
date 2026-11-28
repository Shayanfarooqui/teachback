import { assessTranscript } from "@/lib/assess.functions";
import { mockAssessment } from "./mock";
import type { AssessmentService } from "./types";

export let lastAssessmentNote: string | null = null;

export const liveAssessment: AssessmentService = {
  mode: "live",
  async assess(topicId, attempt, transcript, conversationId) {
    lastAssessmentNote = null;
    try {
      const { report, error } = await assessTranscript({
        data: {
          topic: topicId,
          attempt,
          transcript,
          ...(conversationId === undefined ? {} : { conversationId }),
        },
      });
      if (report) return report;
      lastAssessmentNote = error ?? "AI analysis unavailable — showing a sample report.";
    } catch {
      lastAssessmentNote = "AI analysis unavailable — showing a sample report.";
    }
    return mockAssessment.assess(topicId, attempt, transcript);
  },
};
