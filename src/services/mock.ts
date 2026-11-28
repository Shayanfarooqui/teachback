import {
  ATTEMPT_1_SCRIPT,
  ATTEMPT_2_SCRIPT,
  REPORT_1,
  REPORT_2,
  STUDENT_FOLLOWUPS,
  type Report,
  type Turn,
} from "@/data/demo";
import { getCharacterForTopic } from "@/data/characters";
import type { AssessmentService, ConversationService } from "./types";

const scriptFor = (topicId: string, attempt: number): Turn[] => {
  if (topicId === "newtons-laws") return attempt >= 2 ? ATTEMPT_2_SCRIPT : ATTEMPT_1_SCRIPT;
  return [
    {
      speaker: "student",
      mood: "curious",
      text:
        attempt >= 2
          ? getCharacterForTopic(topicId).rematchGreeting
          : getCharacterForTopic(topicId).greeting,
    },
  ];
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockConversation: ConversationService = {
  mode: "simulated",
  start: (topicId, attempt) => [scriptFor(topicId, attempt)[0]!],
  nextScriptedUserTurn(topicId, attempt, index) {
    const t = scriptFor(topicId, attempt)[index];
    return t && t.speaker === "user" ? t : null;
  },
  async reply(topicId, attempt, index, userText) {
    await wait(900);
    const script = scriptFor(topicId, attempt);
    const scripted = script[index + 1];
    const userWasScripted = script[index]?.text === userText;
    if (userWasScripted && scripted?.speaker === "student") return scripted;
    if (userWasScripted && !scripted) return null;
    const moods = ["curious", "thinking", "confused"] as const;
    return {
      speaker: "student",
      mood: moods[index % 3] ?? "curious",
      text: STUDENT_FOLLOWUPS[index % STUDENT_FOLLOWUPS.length]!,
    };
  },
};

export const mockAssessment: AssessmentService = {
  mode: "simulated",
  async assess(_topicId, attempt): Promise<Report> {
    await wait(300);
    return attempt >= 2 ? REPORT_2 : REPORT_1;
  },
};
