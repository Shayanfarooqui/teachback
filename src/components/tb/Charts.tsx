import type { CategoryScores, ConceptNode, Mastery } from "@/data/demo";
import { cn } from "@/lib/utils";

export function ScoreRing({
  value,
  label,
  size = 160,
  tone = "primary",
}: {
  value: number;
  label?: string;
  size?: number;
  tone?: "primary" | "accent" | "muted";
}) {
  return (
    <div
      className="relative flex shrink-0 flex-col items-center justify-center border-4 border-foreground bg-card p-4 shadow-soft"
      style={{ width: size, height: size }}
    >
      <span className="absolute left-2 top-2 h-2 w-2 bg-accent" aria-hidden />
      <span className="absolute bottom-2 right-2 h-2 w-2 bg-accent" aria-hidden />
      <span className="font-display text-[7px] uppercase text-muted-foreground">Clarity</span>
      <span
        className={cn(
          "mt-3 font-display leading-none",
          size < 140 ? "text-2xl" : "text-3xl",
          tone === "accent"
            ? "text-primary"
            : tone === "muted"
              ? "text-muted-foreground"
              : "text-foreground",
        )}
      >
        {value}
        <span className="text-lg">%</span>
      </span>
      {label && (
        <span className="mt-3 font-display text-[7px] uppercase text-muted-foreground">
          {label}
        </span>
      )}
      <div className="mt-4 flex h-2 w-4/5 gap-0.5" aria-hidden>
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "flex-1",
              i < Math.round(value / 10)
                ? tone === "muted"
                  ? "bg-muted-foreground"
                  : "bg-accent"
                : "bg-muted",
            )}
          />
        ))}
      </div>
    </div>
  );
}

export const CATEGORY_LABELS: Record<keyof CategoryScores, string> = {
  accuracy: "Conceptual accuracy",
  clarity: "Clarity & simplicity",
  depth: "Depth of understanding",
  examples: "Examples & analogies",
};

export function CategoryBars({
  scores,
  previous,
}: {
  scores: CategoryScores;
  previous?: CategoryScores;
}) {
  return (
    <div className="space-y-5">
      {(Object.keys(CATEGORY_LABELS) as (keyof CategoryScores)[]).map((k) => (
        <div key={k}>
          <div className="mb-2 flex items-end justify-between gap-3">
            <span className="font-display text-[8px] uppercase leading-relaxed">
              {CATEGORY_LABELS[k]}
            </span>
            <span className="whitespace-nowrap font-display text-[9px]">
              {previous && (
                <span className="mr-2 text-muted-foreground line-through">{previous[k]}</span>
              )}
              {scores[k]}
              {previous && <span className="ml-2 text-primary">+{scores[k] - previous[k]}</span>}
            </span>
          </div>
          <div
            className="flex h-5 gap-1 border-2 border-foreground bg-muted p-0.5"
            role="img"
            aria-label={`${CATEGORY_LABELS[k]}: ${scores[k]} out of 100`}
          >
            {Array.from({ length: 10 }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "relative flex-1",
                  i < Math.round(scores[k] / 10) ? "bg-primary" : "bg-card",
                )}
              >
                {previous && i === Math.min(9, Math.floor(previous[k] / 10)) && (
                  <span className="absolute inset-y-0 right-0 w-0.5 bg-destructive" />
                )}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const masteryStyle: Record<Mastery, string> = {
  understood: "bg-success text-primary-foreground border-success",
  partial: "bg-accent text-accent-foreground border-foreground",
  missing: "bg-muted text-muted-foreground border-dashed border-muted-foreground",
};
export const MASTERY_LABEL: Record<Mastery, string> = {
  understood: "Mastered",
  partial: "Partly unlocked",
  missing: "Locked",
};

export function MasteryMap({ nodes, edges }: { nodes: ConceptNode[]; edges: [string, string][] }) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <div>
      <div className="relative h-80 w-full bg-background paper">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
        >
          {edges.map(
            ([a, b]) =>
              byId[a] &&
              byId[b] && (
                <line
                  key={a + b}
                  x1={byId[a].x}
                  y1={byId[a].y}
                  x2={byId[b].x}
                  y2={byId[b].y}
                  className="stroke-primary"
                  strokeWidth="2"
                  strokeDasharray="3 3"
                  vectorEffect="non-scaling-stroke"
                />
              ),
          )}
        </svg>
        {nodes.map((n) => (
          <div
            key={n.id}
            title={MASTERY_LABEL[n.mastery]}
            className={cn(
              "absolute max-w-[44%] -translate-x-1/2 -translate-y-1/2 border-2 px-3 py-2 text-center font-display text-[7px] uppercase leading-relaxed shadow-soft",
              masteryStyle[n.mastery],
            )}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            {n.label}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-base">
        {(Object.keys(MASTERY_LABEL) as Mastery[]).map((m) => (
          <span key={m} className="flex items-center gap-1.5">
            <span className={cn("h-3 w-3 border-2", masteryStyle[m])} />
            {MASTERY_LABEL[m]}
          </span>
        ))}
      </div>
    </div>
  );
}
