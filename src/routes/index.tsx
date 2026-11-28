import { createFileRoute } from "@tanstack/react-router";
import { Companion } from "@/components/tb/Companion";
import { BtnLink } from "@/components/tb/ui";
import { CHARACTERS } from "@/data/characters";
import { meta } from "@/lib/meta";
import mapImg from "@/assets/overworld-map.webp";

export const Route = createFileRoute("/")({
  head: () =>
    meta(
      "TeachBack — Don't just learn it. Teach it.",
      "A pixel quest where you learn by teaching curious apprentices out loud.",
    ),
  component: Intro,
});

const STEPS = [
  ["1", "Pick a stage", "Choose a glowing stage on the world map."],
  ["2", "Teach out loud", "Explain the topic to a curious apprentice using your voice."],
  ["3", "Explore the realms", "Every stage is open — visit any apprentice whenever you like."],
];

function Intro() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <img
        src={mapImg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-40 blur-[2px]"
      />
      <div className="relative w-full max-w-3xl animate-rise border-4 border-foreground bg-card p-6 text-center shadow-lift sm:p-10">
        <p className="font-display text-[8px] uppercase text-muted-foreground">
          A learning adventure
        </p>
        <h1 className="mt-4 text-3xl leading-[1.4] sm:text-5xl">TeachBack</h1>
        <p className="mt-3 text-2xl leading-tight">Don't just learn it. Teach it.</p>
        <div className="mt-6 flex items-end justify-center gap-2 sm:gap-4">
          {CHARACTERS.map((c) => (
            <Companion key={c.id} id={c.id} mood="excited" size={84} />
          ))}
        </div>
        <ol className="mt-6 grid gap-3 text-left sm:grid-cols-3">
          {STEPS.map(([n, t, d]) => (
            <li key={n} className="border-2 border-foreground bg-secondary p-3">
              <p className="font-display text-[9px] uppercase leading-relaxed">
                {n}. {t}
              </p>
              <p className="mt-1 text-lg leading-tight">{d}</p>
            </li>
          ))}
        </ol>
        <BtnLink to="/map" className="mt-8">
          Press start ▶
        </BtnLink>
      </div>
    </main>
  );
}
