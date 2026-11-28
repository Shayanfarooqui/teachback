import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, Lock } from "lucide-react";
import { Logo } from "./Logo";
import { PixelTopicIcon } from "./PixelTopicIcon";
import adventurer from "@/assets/characters/adventurer.webp";
import { TOPICS } from "@/data/topics";
import { getCharacterForTopic } from "@/data/characters";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/session-context";
import { bestScore, nextStop, stageStates } from "@/lib/session";
import mapImg from "@/assets/overworld-map.webp";

/** Where each stage sits on the painted map, in % of width/height (same order as TOPICS). */
/** Ambient map motion, in % of the map: ocean wave glints and waterfall shimmer. */
const WAVES: [number, number][] = [
  [6, 12],
  [20, 6],
  [40, 5],
  [58, 8],
  [86, 10],
  [95, 45],
  [92, 70],
  [40, 90],
  [55, 88],
  [70, 93],
  [84, 86],
  [22, 95],
  [60, 97],
  [96, 92],
  [30, 82],
];
const FALLS: [number, number, number][] = [
  [36, 69, 6],
  [65.5, 29, 5],
  [83.4, 50, 6],
];

const PINS: Record<string, [number, number]> = {
  "newtons-laws": [16, 80],
  photosynthesis: [26, 47],
  electricity: [46, 56],
  greenhouse: [66, 63],
  energy: [75, 33],
  solar: [90, 20],
};

export function QuestBoard() {
  const navigate = useNavigate();
  const { state } = useSession();
  const states = stageStates(
    TOPICS.map((t) => t.id),
    state,
  );
  const pts = TOPICS.map((t) => PINS[t.id] ?? [50, 50]);
  const current = Math.max(0, states.indexOf("open"));
  const [pos, setPos] = useState(current);
  const [target, setTarget] = useState(current);
  const [facing, setFacing] = useState<1 | -1>(1);
  const walking = pos !== target;
  const enter = (i: number) => navigate({ to: "/learn/$topic", params: { topic: TOPICS[i]!.id } });

  // Walk one stage at a time along the trail towards the target.
  useEffect(() => {
    if (!walking) return;
    const dir = target > pos ? 1 : -1;
    const next = pos + dir;
    setFacing((pts[next]![0] ?? 0) >= (pts[pos]![0] ?? 0) ? 1 : -1);
    const t = setTimeout(() => setPos(next), 380);
    return () => clearTimeout(t);
  }, [pos, target, walking]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (walking) return;
      const k = e.key.toLowerCase();
      if (["arrowright", "arrowup", "d", "w"].includes(k)) {
        e.preventDefault();
        setTarget(nextStop(states, pos, 1));
      } else if (["arrowleft", "arrowdown", "a", "s"].includes(k)) {
        e.preventDefault();
        setTarget(nextStop(states, pos, -1));
      } else if (k === "enter" || k === " ") {
        if ((e.target as HTMLElement).tagName === "BUTTON") return;
        e.preventDefault();
        enter(pos);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const [ax = 50, ay = 50] = pts[pos] ?? [];
  // Camera: pan the oversized map so the adventurer stays in view, clamped to the map edges.
  const [vp, setVp] = useState<{ w: number; h: number } | null>(null);
  const [panReady, setPanReady] = useState(false);
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    on();
    const t = setTimeout(() => setPanReady(true), 100);
    window.addEventListener("resize", on);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", on);
    };
  }, []);
  let camera: CSSProperties = { left: "50%", top: "50%", transform: "translate(-50%, -50%)" };
  if (vp) {
    const W = Math.max(vp.w, vp.h * 1.5),
      H = (W * 2) / 3;
    const clamp = (v: number, lo: number) => Math.min(0, Math.max(lo, v));
    const tx = clamp(vp.w / 2 - (ax / 100) * W, vp.w - W),
      ty = clamp(vp.h / 2 - (ay / 100) * H, vp.h - H);
    camera = { left: 0, top: 0, transform: `translate(${tx}px, ${ty}px)` };
  }
  const here = TOPICS[pos]!;
  const hereBest = bestScore(state[here.id]);
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-foreground">
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 border-b-2 border-foreground bg-card/90 px-4 py-2">
        <Logo />
        <p className="hidden text-lg leading-tight md:block">
          All stages are open. Choose your next adventure.
        </p>
      </header>
      <section aria-label="Overworld map" className="absolute inset-0">
        <div
          className={cn(
            "absolute aspect-[3/2]",
            panReady && "transition-transform duration-[380ms] ease-linear",
          )}
          style={{ width: "max(100vw, 150vh)", ...camera }}
        >
          <div aria-hidden className="map-ambient pointer-events-none absolute inset-0">
            {WAVES.map(([x, y], i) => (
              <span
                key={i}
                className="map-wave"
                style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.37) % 2.4}s` }}
              />
            ))}
            {FALLS.map(([x, y, h], i) => (
              <span
                key={i}
                className="map-fall"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  height: `${h}%`,
                  animationDelay: `${i * 0.2}s`,
                }}
              />
            ))}
          </div>
          <img
            src={mapImg}
            alt="Painted pixel map of the TeachBack world"
            className="absolute inset-0 h-full w-full object-cover"
            width={1536}
            height={1024}
          />
          {TOPICS.map((t, i) => {
            const st = states[i]!;
            const locked = st === "locked";
            const ch = getCharacterForTopic(t.id);
            const [x, y] = pts[i]!;
            const b = bestScore(state[t.id]);
            return (
              <button
                key={t.id}
                disabled={locked}
                aria-label={locked ? `${t.title} — locked` : t.title}
                onClick={() => (i === pos && !walking ? enter(i) : setTarget(i))}
                className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center disabled:cursor-not-allowed"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <span
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center border-4 border-foreground shadow-soft transition sm:h-14 sm:w-14",
                    st === "cleared"
                      ? "bg-success"
                      : st === "open"
                        ? "bg-accent ring-4 ring-card group-hover:-translate-y-1"
                        : "bg-muted",
                  )}
                >
                  {locked ? (
                    <Lock className="h-4 w-4 sm:h-6 sm:w-6" />
                  ) : (
                    <PixelTopicIcon topic={t.id} size={32} />
                  )}
                  <span className="absolute -left-2 -top-2 border-2 border-foreground bg-card px-1 font-display text-[7px]">
                    {i + 1}
                  </span>
                  {st === "cleared" && (
                    <Check className="absolute -bottom-2 -right-2 h-5 w-5 border-2 border-foreground bg-card" />
                  )}
                </span>
                <span
                  className={cn(
                    "mt-1 hidden max-w-[11rem] border-2 border-foreground px-2 py-1 text-center font-display text-[7px] uppercase leading-relaxed shadow-soft md:block",
                    locked ? "bg-muted text-muted-foreground" : "bg-card",
                  )}
                >
                  {t.title}
                  <br />
                  <span className="normal-case">
                    {locked ? "Locked" : `Teach ${ch.name}${b != null ? ` · Best ${b}%` : ""}`}
                  </span>
                </span>
              </button>
            );
          })}
          <div
            aria-hidden
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full transition-[left,top] duration-[380ms] ease-linear"
            style={{ left: `${ax}%`, top: `calc(${ay}% - 30px)` }}
          >
            {!walking && (
              <div
                className={cn(
                  "absolute bottom-full mb-1 w-max max-w-[14rem] border-2",
                  ax < 25 ? "left-0" : ax > 75 ? "right-0" : "left-1/2 -translate-x-1/2",
                  " border-foreground bg-card px-2 py-1 text-center font-display text-[7px] uppercase leading-relaxed shadow-soft",
                )}
              >
                Stage {pos + 1}: {here.title}
                {hereBest != null && <> · Best {hereBest}%</>}
                <br />
                <span className="text-primary">Press Enter ▶</span>
              </div>
            )}
            <img
              src={adventurer}
              alt=""
              width={126}
              height={192}
              className={cn(
                "h-16 w-auto [image-rendering:pixelated] sm:h-20",
                walking ? "animate-bounce" : "animate-breathe",
              )}
              style={{ transform: facing === -1 ? "scaleX(-1)" : undefined }}
            />
          </div>
        </div>
      </section>
      <p className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2 border-2 border-foreground bg-card/90 px-2 py-1 font-display text-[7px]">
        Arrow keys to walk · Enter or tap the stage again to begin
      </p>
    </div>
  );
}
