import { cn } from "@/lib/utils";

export function Waveform({
  active,
  tone = "primary",
}: {
  active: boolean;
  tone?: "primary" | "accent";
}) {
  return (
    <div className="flex h-12 items-center gap-1" aria-hidden>
      {Array.from({ length: 24 }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "w-1.5 transition-all",
            tone === "primary" ? "bg-primary" : "bg-accent",
            active ? "h-full animate-wave" : "h-1.5 opacity-40",
          )}
          style={{
            animationDelay: `${(i * 73) % 900}ms`,
            animationDuration: `${600 + ((i * 131) % 500)}ms`,
          }}
        />
      ))}
    </div>
  );
}
