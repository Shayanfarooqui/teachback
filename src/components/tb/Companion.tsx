import type { Mood } from "@/data/demo";
import type { CharacterId } from "@/data/characters";
import { cn } from "@/lib/utils";
import pip from "@/assets/characters/pip.webp";
import bram from "@/assets/characters/bram.webp";
import sylva from "@/assets/characters/sylva.webp";
import orion from "@/assets/characters/orion.webp";

const SPRITES: Record<CharacterId, string> = { pip, bram, sylva, orion };
const BUBBLE: Partial<Record<Mood, string>> = {
  confused: "?",
  thinking: "…",
  excited: "!",
  understanding: "♪",
};

/** Pixel-art character sprite with a mood bubble. */
export function Companion({
  id,
  mood,
  speaking,
  size = 240,
}: {
  id: CharacterId;
  mood: Mood;
  speaking?: boolean;
  size?: number;
}) {
  const bubble = BUBBLE[mood];
  return (
    <div
      className={cn("relative", speaking ? "animate-bounce" : "animate-breathe")}
      style={{ width: size, height: size }}
    >
      <img
        src={SPRITES[id]}
        alt={`${id} is ${mood}`}
        width={size}
        height={size}
        className="pixel-sprite h-full w-full object-contain [image-rendering:pixelated]"
      />
      {bubble && size >= 80 && (
        <span
          className="absolute right-0 top-0 flex h-[22%] w-[22%] items-center justify-center border-2 border-foreground bg-card font-display text-accent-foreground shadow-soft"
          style={{ fontSize: size / 10 }}
        >
          {bubble}
        </span>
      )}
    </div>
  );
}
