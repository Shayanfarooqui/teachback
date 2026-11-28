export type TrainingAnimationKind = "inertia" | "carts" | "skaters" | "swimmer" | "rocket";

export interface TrainingStep {
  title: string;
  objective: string;
  explanation: string;
  example: { title: string; text: string };
  question: string;
  choices: string[];
  correct: number;
  feedback: string;
  hint: string;
  diagram?: "force-pair";
  animation?: TrainingAnimationKind;
}

export const NEWTON_TRAINING: TrainingStep[] = [
  {
    title: "The rule of motion",
    objective: "Discover inertia",
    animation: "inertia",
    explanation:
      "An object keeps its speed and direction unless a net force changes them. A still object stays still. A moving object keeps moving. This is Newton’s first law — inertia.",
    example: {
      title: "An icy adventure",
      text: "A puck glides across smooth ice. Friction eventually slows it, but without friction it would keep going.",
    },
    question: "A puck moves on frictionless ice. No net force acts on it. What happens?",
    choices: ["It gradually stops", "It keeps moving at the same velocity", "It gets faster"],
    correct: 1,
    feedback: "Exactly! A force changes motion; it isn’t needed to maintain constant velocity.",
    hint: "Imagine removing every force that could slow the puck down.",
  },
  {
    title: "Power and weight",
    objective: "Connect force, mass and acceleration",
    animation: "carts",
    explanation:
      "Newton’s second law is F = m × a. More net force means more acceleration. With the same net force, a lighter object accelerates more than a heavier one.",
    example: {
      title: "Two supply carts",
      text: "Push an empty cart and a loaded cart equally hard. The empty cart changes speed more quickly.",
    },
    question: "The same net force pushes a 30 kg cart and a 60 kg cart. Which accelerates more?",
    choices: ["The 30 kg cart", "The 60 kg cart", "They accelerate equally"],
    correct: 0,
    feedback: "Yes! Half the mass means twice the acceleration for the same net force.",
    hint: "Use a = F ÷ m. What happens when the mass is smaller?",
  },
  {
    title: "The push-back trial",
    objective: "Find an action–reaction pair",
    explanation:
      "Whenever A pushes B, B pushes A with an equal force in the opposite direction. These forces happen together — even if only one person decides to push. This is Newton’s third law.",
    example: {
      title: "Skaters on the ice",
      text: "The force on each skater is 50 N, but the lighter skater accelerates more.",
    },
    animation: "skaters",
    question: "A pushes B with 50 N. How hard does B push A?",
    choices: ["25 N", "50 N in the opposite direction", "100 N"],
    correct: 1,
    feedback: "Equal and opposite! Neither skater gets a stronger force.",
    hint: "The third law is about paired forces, not equal accelerations.",
  },
  {
    title: "Disarm the misconception",
    objective: "Explain why the forces don’t cancel",
    animation: "swimmer",
    explanation:
      "Action–reaction forces act on DIFFERENT objects. To find the net force on a skater, add only the forces acting on that skater — not the force acting on their partner.",
    example: {
      title: "A swimmer’s escape",
      text: "Your hands push the water backwards. The water pushes your body forwards. One force acts on water; the other acts on you.",
    },
    question: "Why don’t the swimmer’s action–reaction forces cancel?",
    choices: [
      "The forward force is bigger",
      "The forces happen at different times",
      "They act on different objects",
    ],
    correct: 2,
    feedback: "That’s the key! Only forces on the same object can be added to find its net force.",
    hint: "Name the object receiving each force: water, then swimmer.",
  },
  {
    title: "The final field test",
    objective: "Use the laws in a new situation",
    animation: "rocket",
    explanation:
      "A rocket pushes exhaust gas down. The gas pushes the rocket up. The forces are equal and opposite, and act on different objects. The rocket needs no ground to push against.",
    example: {
      title: "Beyond the atmosphere",
      text: "A rocket can accelerate in space by ejecting gas. The gas is its action–reaction partner.",
    },
    question:
      "Pip says a rocket can’t accelerate in space because there is nothing to push on. What would you say?",
    choices: [
      "It pushes exhaust gas, and the gas pushes it back",
      "It pushes against the ground from a distance",
      "There is no gravity in space",
    ],
    correct: 0,
    feedback:
      "You’re ready to teach! Explain who pushes whom, which object each force acts on, and why the forces don’t cancel.",
    hint: "A rocket carries something it can push out: its exhaust gas.",
  },
];

const FOUNDATIONS: Record<
  string,
  {
    idea: string;
    example: string;
    question: string;
    choices: string[];
    correct: number;
    correction: string;
  }
> = {
  photosynthesis: {
    idea: "Plants use light energy to make sugars from carbon dioxide and water, releasing oxygen. Most of a growing tree’s dry mass comes from carbon dioxide in the air, not soil.",
    example: "A seedling gains mass as its leaves take in carbon dioxide and make sugars.",
    question: "Where does most of a tree’s dry mass come from?",
    choices: ["Minerals in soil", "Carbon dioxide in the air", "Sunlight turning into matter"],
    correct: 1,
    correction:
      "Carbon from carbon dioxide becomes part of the sugars and other materials in the tree.",
  },
  electricity: {
    idea: "Current is the flow of electric charge. Voltage is the energy transferred per unit charge. A complete conducting loop lets current flow; resistance limits that flow.",
    example: "Opening a switch breaks a simple battery-and-bulb circuit, so the bulb goes dark.",
    question: "Why does opening the switch turn the bulb off?",
    choices: [
      "It breaks the conducting loop",
      "It uses up all the charge",
      "It increases the battery’s voltage",
    ],
    correct: 0,
    correction: "The current needs a complete path through the bulb and back to the battery.",
  },
  greenhouse: {
    idea: "Earth absorbs sunlight and emits infrared radiation. Greenhouse gases absorb and re-emit some of that infrared energy, reducing heat loss to space and warming the surface.",
    example:
      "Adding carbon dioxide changes Earth’s energy balance, so the surface warms until outgoing energy balances incoming energy again.",
    question: "What do greenhouse gases absorb that helps warm Earth?",
    choices: [
      "Only visible sunlight",
      "Infrared radiation emitted by Earth",
      "All oxygen in the atmosphere",
    ],
    correct: 1,
    correction:
      "They interact with outgoing infrared radiation. The atmosphere is not a solid lid.",
  },
  energy: {
    idea: "Energy is transferred between objects and transformed between forms. In an isolated system, the total energy stays the same. Energy that seems lost often becomes thermal energy.",
    example:
      "A roller coaster converts gravitational potential energy into kinetic energy as it descends. Friction transfers some energy into heat.",
    question: "When friction slows a coaster, what happens to its energy?",
    choices: ["It disappears", "It becomes new matter", "Some transfers into thermal energy"],
    correct: 2,
    correction:
      "The energy still exists, but is spread into thermal energy in the wheels, track and surroundings.",
  },
  solar: {
    idea: "A solar cell absorbs photons. Their energy can free charge carriers in a semiconductor. An internal electric field separates those charges, allowing current through a connected circuit.",
    example:
      "Light falling on a connected solar panel transfers energy into electrical energy that can power a device.",
    question: "What starts the process in a solar cell?",
    choices: [
      "Photons transferring energy to the semiconductor",
      "The panel burning sunlight",
      "Heat creating electrons from nothing",
    ],
    correct: 0,
    correction:
      "Light transfers energy to existing electrons; the cell separates charges rather than creating them from nothing.",
  },
};

export function getTraining(topic: string, title: string): TrainingStep[] {
  if (topic === "newtons-laws") return NEWTON_TRAINING;
  const foundation = FOUNDATIONS[topic];
  if (!foundation)
    return [
      {
        title: "Build your explanation",
        objective: `Prepare to explain ${title}`,
        explanation: `Choose one central idea in ${title}. Identify what causes what, then connect it to an everyday example.`,
        example: {
          title: "Your field example",
          text: "Think of a situation where the idea changes something you can observe.",
        },
        question: "Which is the strongest way to explain an idea?",
        choices: [
          "Use jargon without defining it",
          "Connect a cause, an effect and a concrete example",
          "Repeat its name",
        ],
        correct: 1,
        feedback:
          "A clear cause-and-effect explanation gives your apprentice something to understand.",
        hint: "An explanation should show how or why something happens.",
      },
    ];
  return [
    {
      title: "Discover the core idea",
      objective: "Understand the mechanism",
      explanation: foundation.idea,
      example: { title: "In the field", text: foundation.example },
      question: foundation.question,
      choices: foundation.choices,
      correct: foundation.correct,
      feedback: foundation.correction,
      hint: foundation.idea,
    },
    {
      title: "Trace the cause and effect",
      objective: "Connect the idea to an example",
      explanation: foundation.example,
      example: { title: "Your teaching toolkit", text: foundation.correction },
      question: "Which explanation connects the example to its mechanism?",
      choices: [
        "It happens because that’s what this topic does",
        foundation.correction,
        "It’s too complicated to explain",
      ],
      correct: 1,
      feedback: "Good — naming the mechanism makes your explanation useful.",
      hint: "Choose the answer that explains what changes and why.",
    },
    {
      title: "Ready your teaching toolkit",
      objective: "Prepare a clear explanation",
      explanation: foundation.idea,
      example: {
        title: "Explain it simply",
        text: "Start with the main idea, describe the cause and effect, then give your apprentice a concrete example.",
      },
      question: "Your apprentice still looks confused. What should you try?",
      choices: [
        "Repeat the same jargon more loudly",
        "Skip the part they don’t understand",
        "Use a concrete example and connect it to the mechanism",
      ],
      correct: 2,
      feedback: "Ready for your encounter! Keep checking what your apprentice understands.",
      hint: "A new example can connect an unfamiliar idea to something familiar.",
    },
  ];
}
