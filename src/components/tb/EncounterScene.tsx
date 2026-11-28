import { Companion } from "@/components/tb/Companion";
import type { Character } from "@/data/characters";
import type { Mood } from "@/data/demo";
import bramWorkshop from "@/assets/encounter-bram.png";
import forest from "@/assets/encounter-forest.png";
import orionSpire from "@/assets/encounter-orion.png";
import sylvaCanopy from "@/assets/encounter-sylva.png";

const encounterBackgrounds: Record<Character["id"], { src: string; alt: string }> = {
  pip: {
    src: forest,
    alt: "A sunlit pixel-art forest clearing with ancient trees and a stone arch",
  },
  bram: {
    src: bramWorkshop,
    alt: "A pixel-art clockwork workshop lit by a forge and electric machinery",
  },
  sylva: {
    src: sylvaCanopy,
    alt: "A sunlit pixel-art woodland sanctuary beneath an ancient living canopy",
  },
  orion: {
    src: orionSpire,
    alt: "A pixel-art celestial observatory above the clouds at a golden sunset",
  },
};

/** The encounter scenery is presentation-only; the teach route owns session state. */
export function EncounterScene({
  character,
  mood,
  speaking,
  title,
  attempt,
}: {
  character: Character;
  mood: Mood;
  speaking: boolean;
  title: string;
  attempt: number;
}) {
  const background = encounterBackgrounds[character.id];

  return (
    <section
      aria-label={`${character.name} encounter`}
      className="encounter-scene relative isolate flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <img
        src={background.src}
        alt={background.alt}
        className="absolute inset-0 -z-10 h-full w-full object-cover object-center [image-rendering:pixelated]"
      />
      <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6">
        <div className="encounter-plaque max-w-md px-4 py-3">
          <p className="font-display text-[8px] uppercase leading-loose text-encounter-gold">
            {character.realm} · {attempt === 2 ? "Rematch" : "Encounter"}
          </p>
          <h1 className="mt-2 text-sm leading-loose sm:text-lg">{title}</h1>
        </div>
        <div className="encounter-plaque px-4 py-3">
          <p className="font-display text-[8px] uppercase leading-loose text-encounter-gold">
            Your quest
          </p>
          <p className="mt-1 text-xl">Help {character.name} understand</p>
        </div>
      </div>
      <div className="encounter-character relative mt-auto flex flex-col items-center pb-2 pt-2">
        <div className="mb-3 border-2 border-encounter-gold bg-encounter-bg px-4 py-2 text-encounter-text shadow-soft">
          <span className="font-display text-[10px]">{character.name}</span>
          <span className="ml-3 text-lg text-encounter-gold">{character.title}</span>
        </div>
        <div className="encounter-sprite">
          <Companion id={character.id} mood={mood} speaking={speaking} size={240} />
        </div>
      </div>
    </section>
  );
}
