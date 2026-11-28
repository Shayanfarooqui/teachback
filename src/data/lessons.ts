export interface Lesson {
  summary: string;
  objectives: string[];
  examples: { title: string; text: string }[];
  terms: { term: string; def: string }[];
  misconceptions: { myth: string; truth: string }[];
  diagram?: "force-pair";
}

export const NEWTON_LESSON: Lesson = {
  summary:
    "Newton's three laws describe how forces change motion. An object keeps doing what it's doing unless a force acts on it (1st law). A bigger force — or a lighter object — means a bigger change in motion: F = m × a (2nd law). And forces always come in pairs: when A pushes B, B pushes A back just as hard, in the opposite direction (3rd law). The key twist: those two paired forces act on different objects, so they never cancel each other out.",
  objectives: [
    "Explain inertia using an everyday situation",
    "Relate force, mass and acceleration in plain words",
    "Identify action–reaction pairs and which object each force acts on",
    "Explain why paired forces don't cancel",
  ],
  examples: [
    { title: "Swimming", text: "You push water backwards; the water pushes you forwards." },
    {
      title: "Rocket launch",
      text: "The rocket pushes gas down; the gas pushes the rocket up — no ground needed.",
    },
    {
      title: "Skateboard push",
      text: "Push off a friend on skateboards and you both roll apart — the lighter one faster.",
    },
  ],
  terms: [
    { term: "Force", def: "A push or pull, measured in newtons (N)." },
    { term: "Inertia", def: "An object's tendency to keep its current motion." },
    { term: "Acceleration", def: "How quickly velocity changes." },
    { term: "Force pair", def: "Two equal, opposite forces acting on two different objects." },
    { term: "Net force", def: "The total of all forces acting on ONE object." },
  ],
  misconceptions: [
    {
      myth: "Action and reaction cancel out, so nothing moves.",
      truth:
        "They act on different objects, so they can't cancel. Only forces on the same object add up.",
    },
    {
      myth: "The bigger object pushes harder.",
      truth: "The forces are always equal. The lighter object just accelerates more.",
    },
    {
      myth: "Moving things need a constant force to keep moving.",
      truth: "Without friction, they'd keep moving forever. Force changes motion.",
    },
  ],
  diagram: "force-pair",
};

export const getLesson = (topicTitle: string, id: string): Lesson =>
  id === "newtons-laws"
    ? NEWTON_LESSON
    : {
        summary: `${topicTitle} is a big idea that's easiest to understand by breaking it into its main parts, linking each part to something you've seen in everyday life, and checking which common beliefs about it are wrong. Read the key points below, then try to explain it as if to a curious 10-year-old.`,
        objectives: [
          `Describe what ${topicTitle} is in one sentence`,
          "Explain the main cause-and-effect at work",
          "Give a real-world example",
          "Spot one common misconception",
        ],
        examples: [
          {
            title: "Everyday life",
            text: `Where would you notice ${topicTitle} at home or outside?`,
          },
        ],
        terms: [{ term: "Key idea", def: `The core principle behind ${topicTitle}.` }],
        misconceptions: [
          {
            myth: "It's too complicated to explain simply.",
            truth: "If you understand it, you can explain it with an everyday example.",
          },
        ],
      };
