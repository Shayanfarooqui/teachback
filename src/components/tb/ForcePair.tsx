import { useState } from "react";
import { cn } from "@/lib/utils";
import { Btn } from "@/components/tb/ui";

/** Two pixel skaters: tap to choose who pushes. Shows equal forces on different objects. */
export function ForcePairDiagram() {
  const [pusher, setPusher] = useState<"A" | "B">("A");
  const [pushed, setPushed] = useState(false);
  const go = (p: "A" | "B") => {
    setPusher(p);
    setPushed(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setPushed(true)));
  };
  return (
    <div>
      <div className="relative h-48 overflow-hidden border-2 border-foreground bg-secondary paper">
        <div className="absolute bottom-6 left-0 right-0 h-2 bg-primary" />
        <div
          className={cn(
            "absolute bottom-8 flex flex-col items-center transition-all duration-1000 ease-out",
            pushed ? "left-[3%]" : "left-[24%]",
          )}
        >
          <span className="mb-1 border-2 border-foreground bg-primary px-2 py-1 font-display text-[7px] text-primary-foreground">
            ← 50 N ON A
          </span>
          <div className="flex h-16 w-14 items-center justify-center border-4 border-foreground bg-primary font-display text-xl text-primary-foreground shadow-soft">
            A
          </div>
          <span className="mt-1 text-base">60 kg · slower</span>
        </div>
        <div
          className={cn(
            "absolute bottom-8 flex flex-col items-center transition-all duration-700 ease-out",
            pushed ? "left-[64%]" : "left-[58%]",
          )}
        >
          <span className="mb-1 border-2 border-foreground bg-accent px-2 py-1 font-display text-[7px] text-accent-foreground">
            50 N ON B →
          </span>
          <div className="flex h-12 w-11 items-center justify-center border-4 border-foreground bg-accent font-display text-base text-accent-foreground shadow-soft">
            B
          </div>
          <span className="mt-1 text-base">30 kg · faster</span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Btn
          variant={pusher === "A" ? "primary" : "outline"}
          onClick={() => go("A")}
          className="px-4 py-2 text-[8px]"
        >
          A pushes B
        </Btn>
        <Btn
          variant={pusher === "B" ? "primary" : "outline"}
          onClick={() => go("B")}
          className="px-4 py-2 text-[8px]"
        >
          B pushes A
        </Btn>
        <p className="text-lg">
          Whoever pushes, both feel 50 N — one force on each skater. That's why they don't cancel.
        </p>
      </div>
    </div>
  );
}
