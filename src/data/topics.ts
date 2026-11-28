export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
export interface Topic {
  id: string;
  title: string;
  difficulty: Difficulty;
  minutes: number;
  description: string;
  emoji: string;
}

export const TOPICS: Topic[] = [
  {
    id: "newtons-laws",
    title: "Newton's Laws of Motion",
    difficulty: "Beginner",
    minutes: 15,
    description: "Why things move, stop and push back — the three rules behind every motion.",
    emoji: "🍎",
  },
  {
    id: "photosynthesis",
    title: "Photosynthesis",
    difficulty: "Beginner",
    minutes: 12,
    description: "How plants turn sunlight, water and air into food and oxygen.",
    emoji: "🌿",
  },
  {
    id: "electricity",
    title: "Electricity and Circuits",
    difficulty: "Intermediate",
    minutes: 18,
    description: "Current, voltage and resistance — and why a broken loop goes dark.",
    emoji: "⚡",
  },
  {
    id: "greenhouse",
    title: "The Greenhouse Effect",
    difficulty: "Intermediate",
    minutes: 14,
    description: "How some gases trap heat and keep Earth warm — sometimes too warm.",
    emoji: "🌍",
  },
  {
    id: "energy",
    title: "Conservation of Energy",
    difficulty: "Intermediate",
    minutes: 16,
    description: "Energy is never made or destroyed, only changed from one form to another.",
    emoji: "🎢",
  },
  {
    id: "solar",
    title: "How Solar Panels Work",
    difficulty: "Advanced",
    minutes: 20,
    description: "From photons to electrons: turning light directly into electricity.",
    emoji: "☀️",
  },
];

export const getTopic = (id: string): Topic =>
  TOPICS.find((t) => t.id === id) ?? {
    id,
    title: decodeURIComponent(id).replace(/-/g, " "),
    difficulty: "Intermediate",
    minutes: 15,
    description: "Your own topic.",
    emoji: "✨",
  };
