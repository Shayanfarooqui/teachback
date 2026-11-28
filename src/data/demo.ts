export type Mood = "curious" | "listening" | "thinking" | "confused" | "understanding" | "excited";
export interface Turn {
  speaker: "user" | "student";
  text: string;
  mood?: Mood;
  struggle?: boolean;
  live?: boolean;
}
export interface CategoryScores {
  accuracy: number;
  clarity: number;
  depth: number;
  examples: number;
}
export type Mastery = "understood" | "partial" | "missing";
export interface ConceptNode {
  id: string;
  label: string;
  mastery: Mastery;
  x: number;
  y: number;
}
export interface Gap {
  id: string;
  struggled: string;
  why: string;
  simple: string;
  example: string;
  challenge: string;
}
export interface Report {
  overall: number;
  categories: CategoryScores;
  explained: string[];
  missing: string[];
  misconceptions: string[];
  struggles: { quote: string; note: string }[];
  recommendations: string[];
  concepts: ConceptNode[];
  edges: [string, string][];
}

export const ATTEMPT_1_SCRIPT: Turn[] = [
  {
    speaker: "student",
    mood: "curious",
    text: "Hi! I'm Pip. I keep hearing about Newton's third law but I don't get it. Can you teach me?",
  },
  {
    speaker: "user",
    text: "Sure. Newton's third law says that every action has an equal and opposite reaction.",
  },
  { speaker: "student", mood: "curious", text: "Ooh. What does that mean in everyday life?" },
  { speaker: "user", text: "When I push against a wall, the wall pushes back against me." },
  {
    speaker: "student",
    mood: "confused",
    text: "But if both forces are equal, why don't they cancel each other out?",
  },
  {
    speaker: "user",
    text: "Um… they kind of do cancel? That's why the wall doesn't move.",
    struggle: true,
  },
  {
    speaker: "student",
    mood: "confused",
    text: "Hmm, but then how does a rocket move at all? Wouldn't its forces cancel too?",
  },
  {
    speaker: "user",
    text: "I guess the rocket's force is just bigger than the reaction force.",
    struggle: true,
  },
  {
    speaker: "student",
    mood: "thinking",
    text: "So the forces aren't always equal? I'm a bit lost. What does 'reaction' actually push on?",
  },
  {
    speaker: "user",
    text: "It pushes back on… the thing doing the pushing, I think. I'm not totally sure.",
    struggle: true,
  },
  {
    speaker: "student",
    mood: "understanding",
    text: "Okay! I think I get that forces come in pairs. Thanks — I'll think about the cancelling part more.",
  },
];

export const ATTEMPT_2_SCRIPT: Turn[] = [
  {
    speaker: "student",
    mood: "curious",
    text: "Welcome back! Last time I was still confused about why action and reaction forces don't cancel each other out. Could you explain that again using a different example?",
  },
  {
    speaker: "user",
    text: "Sure! Imagine two people on skateboards. If I push my friend, my friend pushes me back with the same force.",
  },
  {
    speaker: "student",
    mood: "listening",
    text: "Same force… so why do you both move instead of staying still?",
  },
  {
    speaker: "user",
    text: "Because the forces act on different objects. My push acts on my friend, their push acts on me. Forces only cancel when they act on the same object.",
  },
  {
    speaker: "student",
    mood: "excited",
    text: "Ohh! So you can't add them together because they're on different things! What about the rocket?",
  },
  {
    speaker: "user",
    text: "The rocket pushes the exhaust gas down, and the gas pushes the rocket up. The upward force on the rocket is bigger than gravity on it, so it accelerates up.",
  },
  { speaker: "student", mood: "thinking", text: "And if my friend is much lighter than you?" },
  {
    speaker: "user",
    text: "The forces are still equal, but the lighter person speeds up more, because acceleration equals force divided by mass.",
  },
  {
    speaker: "student",
    mood: "excited",
    text: "That's so clear! Equal forces, different objects, different accelerations. I could explain that to my friends now!",
  },
];

const edges: [string, string][] = [
  ["pairs", "equal"],
  ["pairs", "different"],
  ["different", "cancel"],
  ["equal", "mass"],
  ["cancel", "net"],
  ["mass", "net"],
];
const nodes = (
  m: Record<"pairs" | "equal" | "different" | "mass" | "cancel" | "net", Mastery>,
): ConceptNode[] => [
  { id: "pairs", label: "Forces come in pairs", mastery: m.pairs, x: 50, y: 14 },
  { id: "equal", label: "Equal & opposite", mastery: m.equal, x: 20, y: 42 },
  { id: "different", label: "Act on different objects", mastery: m.different, x: 80, y: 42 },
  { id: "mass", label: "Mass & acceleration", mastery: m.mass, x: 20, y: 78 },
  { id: "cancel", label: "Why they don't cancel", mastery: m.cancel, x: 80, y: 78 },
  { id: "net", label: "Net force", mastery: m.net, x: 50, y: 92 },
];

export const REPORT_1: Report = {
  overall: 48,
  categories: { accuracy: 42, clarity: 64, depth: 35, examples: 50 },
  explained: ["Forces come in pairs", "The wall pushes back on you"],
  missing: [
    "Paired forces act on different objects",
    "Link between mass and acceleration",
    "Net force on a single object",
  ],
  misconceptions: [
    "Action and reaction cancel each other out",
    "A rocket's force is bigger than the reaction force",
  ],
  struggles: [
    {
      quote: "Um… they kind of do cancel? That's why the wall doesn't move.",
      note: "The forces act on different objects, so they can't cancel.",
    },
    {
      quote: "I guess the rocket's force is just bigger than the reaction force.",
      note: "Paired forces are always exactly equal.",
    },
    {
      quote: "It pushes back on… the thing doing the pushing, I think.",
      note: "Close! Naming both objects clearly is the key step.",
    },
  ],
  recommendations: [
    "Use a two-object example where both things visibly move",
    "Always say which object each force acts on",
    "Connect equal forces to different accelerations (F = m × a)",
  ],
  concepts: nodes({
    pairs: "understood",
    equal: "partial",
    different: "missing",
    mass: "missing",
    cancel: "missing",
    net: "partial",
  }),
  edges,
};

export const REPORT_2: Report = {
  overall: 91,
  categories: { accuracy: 93, clarity: 90, depth: 88, examples: 94 },
  explained: [
    "Forces come in pairs",
    "Paired forces act on different objects",
    "Why paired forces don't cancel",
    "Mass changes acceleration, not force",
    "Rocket propulsion",
  ],
  missing: ["Net force could be named explicitly"],
  misconceptions: [],
  struggles: [
    {
      quote: "The upward force on the rocket is bigger than gravity on it…",
      note: "Great — next time call this the net force.",
    },
  ],
  recommendations: [
    "Try a scenario with friction, like walking",
    "Teach Newton's first law next",
    "Use the term 'net force' when comparing forces on one object",
  ],
  concepts: nodes({
    pairs: "understood",
    equal: "understood",
    different: "understood",
    mass: "understood",
    cancel: "understood",
    net: "partial",
  }),
  edges,
};

export const GAPS: Gap[] = [
  {
    id: "cancel",
    struggled: "Why action and reaction forces don't cancel out.",
    why: "This is the heart of the third law — without it, nothing could ever move.",
    simple:
      "Forces only cancel when they act on the SAME object. Action–reaction pairs always act on TWO DIFFERENT objects.",
    example: "Two skaters push apart: one force acts on each skater, so both roll away.",
    challenge: "Explain why a skater moves, naming which object each force acts on.",
  },
  {
    id: "equal",
    struggled: "Whether paired forces are always equal.",
    why: "Believing one side 'wins' leads to wrong predictions about collisions and rockets.",
    simple: "The pair is always exactly equal in size. What differs is how each object responds.",
    example: "A bug hits a windscreen: same force on both, but the bug has far less mass.",
    challenge: "Explain the bug and windscreen without saying 'stronger'.",
  },
  {
    id: "mass",
    struggled: "Connecting equal forces to different motion.",
    why: "It joins the second and third laws into one picture.",
    simple: "Acceleration = force ÷ mass. Same force, smaller mass, bigger acceleration.",
    example: "A cannon recoils slowly; the cannonball flies fast.",
    challenge: "Explain why a cannon recoils less than the ball moves.",
  },
];

export const IMPROVED_PAIRS = [
  {
    before: "They kind of do cancel? That's why the wall doesn't move.",
    after:
      "The forces act on different objects. Forces only cancel when they act on the same object.",
  },
  {
    before: "The rocket's force is just bigger than the reaction force.",
    after:
      "The gas pushes the rocket up; that upward force is bigger than gravity on the rocket, so it accelerates.",
  },
];

export const STUDENT_FOLLOWUPS = [
  "Interesting! Can you give me a real-world example?",
  "Why does that happen, though?",
  "What would change if the object were much heavier?",
  "Hmm, I'm not sure I follow. Can you say it more simply?",
  "What does that word mean? I haven't learned it yet.",
  "What if we tried that in space — would it still work?",
];
