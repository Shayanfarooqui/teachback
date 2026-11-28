import { createFileRoute } from "@tanstack/react-router";
import { QuestBoard } from "@/components/tb/QuestBoard";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/map")({
  head: () =>
    meta(
      "TeachBack — the overworld",
      "Explore every realm on the TeachBack world map: all stages are open to teach curious apprentices.",
    ),
  component: QuestBoard,
});
