import { cn } from "@/lib/utils";

export const STAGES = ["Train", "Teach", "Gap scan", "Rematch"] as const;

export function StageIndicator({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-1.5 font-display text-[7px] uppercase">
      {STAGES.map((s, i) => (
        <li key={s} className="flex items-center gap-1.5">
          <span
            className={cn(
              "flex items-center gap-1.5 border-2 border-foreground px-2.5 py-2",
              i < current
                ? "bg-accent text-accent-foreground"
                : i === current
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
            )}
          >
            <span>{i < current ? "✓" : i + 1}</span>
            <span className="hidden sm:inline">{s}</span>
          </span>
          {i < STAGES.length - 1 && <span className="h-0.5 w-2 bg-foreground sm:w-5" />}
        </li>
      ))}
    </ol>
  );
}

export function FeynmanCycle() {
  const items = [
    { n: 1, t: "Train", d: "Study the scrolls" },
    { n: 2, t: "Teach", d: "Guide your companion" },
    { n: 3, t: "Gap scan", d: "Reveal hidden weak spots" },
    { n: 4, t: "Rematch", d: "Return stronger" },
  ];
  return (
    <div className="relative mx-auto w-full max-w-sm border-4 border-foreground bg-card p-5 shadow-lift">
      <div className="flex items-center justify-between border-b-2 border-foreground pb-3 font-display text-[9px] uppercase">
        <span>Quest map</span>
        <span className="text-primary">4 checkpoints</span>
      </div>
      <ol className="relative mt-5 space-y-4">
        <div className="absolute bottom-5 left-[15px] top-5 w-1 bg-border" aria-hidden />
        {items.map((it, i) => (
          <li
            key={it.t}
            className="relative flex animate-rise items-center gap-4"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center border-2 border-foreground bg-accent font-display text-[9px] text-accent-foreground">
              {it.n}
            </span>
            <div className="flex-1 border-2 border-foreground bg-background px-3 py-2">
              <div className="font-display text-[8px] uppercase">{it.t}</div>
              <div className="mt-1 text-base leading-none text-muted-foreground">{it.d}</div>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-5 border-t-2 border-dashed border-foreground pt-3 text-center font-display text-[7px] uppercase text-muted-foreground">
        Knowledge is your XP
      </div>
    </div>
  );
}
