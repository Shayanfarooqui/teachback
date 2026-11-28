import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Btn } from "@/components/tb/ui";
import type { TrainingAnimationKind } from "@/data/training";
import { CART_DEMO } from "@/lib/training";

const captions: Record<TrainingAnimationKind, string> = {
  inertia: "No net force. Same speed. Same direction.",
  carts: "Same force · half the mass · twice the acceleration",
  skaters: "Equal forces. Opposite directions. Different skaters.",
  swimmer: "The swimmer pushes water back. Water pushes the swimmer forward.",
  rocket: "Gas goes down. Rocket goes up. No ground needed.",
};

function Pine({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M20 0H32V12H44V24H56V36H0V24H12V12H20Z"
        className="fill-primary stroke-foreground"
        strokeWidth="3"
      />
      <path d="M23 36H33V56H23Z" className="fill-warning stroke-foreground" strokeWidth="3" />
    </g>
  );
}

function Arrow({
  x,
  y,
  left = false,
  label,
}: {
  x: number;
  y: number;
  left?: boolean;
  label: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={left ? "M64 0H0M0 0L12 -10M0 0L12 10" : "M0 0H64M64 0L52 -10M64 0L52 10"}
        className="stroke-accent"
        strokeWidth="5"
        fill="none"
      />
      <text x="32" y="-18" textAnchor="middle" className="demo-label">
        {label}
      </text>
    </g>
  );
}

function Skater({ small = false }: { small?: boolean }) {
  return (
    <g transform={small ? "scale(.8)" : undefined}>
      <path d="M-12 -72H12V-48H-12Z" className="fill-card stroke-foreground" strokeWidth="3" />
      <path
        d="M-16 -80H12V-68H-20V-74H-16Z"
        className="fill-accent stroke-foreground"
        strokeWidth="3"
      />
      <path
        d="M-16 -46H16V-18H-16Z"
        className={small ? "fill-accent stroke-foreground" : "fill-primary stroke-foreground"}
        strokeWidth="3"
      />
      <path
        d="M-10 -18V-2H-22M10 -18V-2H22"
        className="stroke-foreground"
        strokeWidth="7"
        fill="none"
      />
      <path d="M-25 3H-4M4 3H25" className="stroke-primary" strokeWidth="3" />
      <path d="M-3 -59H0M7 -59H10" className="stroke-foreground" strokeWidth="3" />
    </g>
  );
}

function Cart({ heavy = false }: { heavy?: boolean }) {
  return (
    <g>
      <path d="M0 -36H64V-8H0Z" className="fill-warning stroke-foreground" strokeWidth="4" />
      <path d="M8 -29H56M20 -36V-8M44 -36V-8" className="stroke-foreground" strokeWidth="2" />
      {heavy && (
        <path
          d="M8 -36V-57H56V-36M18 -57V-70H46V-57"
          className="fill-muted stroke-foreground"
          strokeWidth="4"
        />
      )}
      <path d="M8 -6H20V6H8ZM44 -6H56V6H44Z" className="fill-foreground" />
      <Arrow x={-80} y={-22} label={`${CART_DEMO.force} N`} />
    </g>
  );
}

function Scene({ kind }: { kind: TrainingAnimationKind }) {
  if (kind === "rocket")
    return (
      <>
        <rect width="640" height="280" className="fill-encounter-bg" />
        <g className="demo-stars fill-encounter-muted">
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M${(i * 137) % 630} ${(i * 73) % 275}h4v4h-4Z`} />
          ))}
        </g>
        <text x="24" y="34" className="demo-label">
          DEEP SPACE
        </text>
        <g className="demo-rocket">
          <g transform="translate(320 180)">
            <path
              d="M-20 -65V-85H-10V-100H10V-85H20V-65H28V-5H-28V-65Z"
              className="fill-card stroke-foreground"
              strokeWidth="4"
            />
            <path
              d="M-28 -30H-44V10H-28ZM28 -30H44V10H28Z"
              className="fill-destructive stroke-foreground"
              strokeWidth="4"
            />
            <path
              d="M-10 -66H10V-46H-10Z"
              className="fill-training-water stroke-foreground"
              strokeWidth="4"
            />
            <g className="demo-exhaust fill-accent">
              <path d="M-18 0H18V20H10V46H-10V20H-18Z" />
              <path d="M-4 54H4V66H-4Z" />
            </g>
            <path
              d="M62 -15V-75M62 -75L52 -65M62 -75L72 -65"
              className="stroke-accent"
              strokeWidth="4"
              fill="none"
            />
            <text x="82" y="-48" className="demo-label">
              ROCKET ↑
            </text>
            <text x="-155" y="35" className="demo-label">
              GAS ↓
            </text>
          </g>
        </g>
      </>
    );
  return (
    <>
      <rect width="640" height="280" className="fill-training-sky" />
      <path
        d="M0 145V110H40V90H90V110H150V95H210V115H290V88H350V100H440V80H510V108H580V90H640V145Z"
        className="fill-secondary"
      />
      <Pine x={25} y={80} />
      <Pine x={550} y={65} />
      <Pine x={480} y={90} />
      <rect
        y="145"
        width="640"
        height="135"
        className={kind === "swimmer" ? "fill-training-water" : "fill-training-ice"}
      />
      {kind === "inertia" && (
        <>
          <g className="demo-ice-lines stroke-training-water" strokeWidth="2">
            <path d="M-100 190H740M-100 245H740M0 145L-70 280M160 145L90 280M320 145L250 280M480 145L410 280M640 145L570 280" />
          </g>
          <text x="24" y="34" className="demo-label">
            NET FORCE = 0
          </text>
          <g className="demo-puck">
            <g transform="translate(0 200)">
              <Arrow x={-30} y={-40} label="v = constant" />
              <path d="M-22 -4H22V10H-22Z" className="fill-foreground" />
              <path
                d="M-22 -10H22V0H-22Z"
                className="fill-muted stroke-foreground"
                strokeWidth="3"
              />
            </g>
          </g>
        </>
      )}
      {kind === "carts" && (
        <>
          <path d="M30 205H610M30 267H610" className="stroke-primary" strokeWidth="3" />
          <text x="24" y="34" className="demo-label">
            F = m × a
          </text>
          <g className="demo-cart-light">
            <g transform="translate(125 197)">
              <Cart />
              <text x="30" y="-53" textAnchor="middle" className="demo-label">
                30 kg · 2 m/s²
              </text>
            </g>
          </g>
          <g className="demo-cart-heavy">
            <g transform="translate(125 259)">
              <Cart heavy />
              <text x="90" y="-26" className="demo-label">
                60 kg · 1 m/s²
              </text>
            </g>
          </g>
        </>
      )}
      {kind === "skaters" && (
        <>
          <text x="24" y="34" className="demo-label">
            ACTION ↔ REACTION
          </text>
          <g className="demo-skater-a">
            <g transform="translate(292 225)">
              <Skater />
              <Arrow x={-80} y={-108} left label="50 N on A" />
              <text x="0" y="35" textAnchor="middle" className="demo-label">
                A · 60 kg
              </text>
            </g>
          </g>
          <g className="demo-skater-b">
            <g transform="translate(350 225)">
              <Skater small />
              <Arrow x={10} y={-108} label="50 N on B" />
              <text x="0" y="35" textAnchor="middle" className="demo-label">
                B · 30 kg
              </text>
            </g>
          </g>
        </>
      )}
      {kind === "swimmer" && (
        <>
          <text x="24" y="34" className="demo-label">
            2 FORCES · 2 OBJECTS
          </text>
          <g className="demo-water stroke-card" strokeWidth="3" fill="none">
            <path d="M-40 175h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24M-40 235h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24m36 0h24" />
          </g>
          <g className="demo-swimmer">
            <g transform="translate(285 192)">
              <path
                d="M-50 -4H25V14H-50Z"
                className="fill-primary stroke-foreground"
                strokeWidth="4"
              />
              <path d="M25 -22H49V2H25Z" className="fill-card stroke-foreground" strokeWidth="3" />
              <path d="M25 -27H49V-15H25Z" className="fill-accent" />
              <path d="M-55 3L-76 -6M-55 10L-76 23" className="stroke-foreground" strokeWidth="6" />
              <g className="demo-swim-arm">
                <path d="M0 3L-20 30H-52" className="stroke-card" strokeWidth="9" fill="none" />
              </g>
              <Arrow x={70} y={-25} label="On swimmer" />
            </g>
          </g>
          <g className="demo-water-push">
            <Arrow x={100} y={234} left label="On water" />
          </g>
        </>
      )}
    </>
  );
}

export function TrainingAnimation({
  kind,
  completed = false,
}: {
  kind: TrainingAnimationKind;
  completed?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return (
    <figure
      className="training-demo my-4 border-2 border-foreground"
      data-paused={paused || hidden || completed}
      data-completed={completed}
    >
      <div className="relative">
        <svg
          viewBox="0 0 640 280"
          preserveAspectRatio="none"
          role="img"
          aria-label={captions[kind]}
          className="block aspect-[16/7] w-full"
          shapeRendering="crispEdges"
        >
          <Scene kind={kind} />
        </svg>
        <Btn
          variant="outline"
          className="absolute right-2 top-2 h-9 w-9 p-0 shadow-none"
          aria-label={paused ? "Play demonstration" : "Pause demonstration"}
          title={paused ? "Play demonstration" : "Pause demonstration"}
          disabled={completed}
          onClick={() => setPaused((value) => !value)}
        >
          {paused || completed ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </Btn>
      </div>
      <figcaption className="border-t-2 border-foreground bg-primary px-4 py-3 text-center text-xl leading-tight text-primary-foreground">
        {captions[kind]}
      </figcaption>
    </figure>
  );
}
