import type { Mood } from "@/data/demo";
import { Companion } from "./Companion";

/** Pip, the default companion. */
export function Student({
  mood,
  speaking,
  size = 260,
}: {
  mood: Mood;
  speaking?: boolean;
  size?: number;
}) {
  return <Companion id="pip" mood={mood} speaking={!!speaking} size={size} />;
}
