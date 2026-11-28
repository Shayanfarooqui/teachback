import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, CircleDashed, PartyPopper } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CategoryBars, ScoreRing } from "@/components/tb/Charts";
import { Shell } from "@/components/tb/Shell";
import { StageIndicator } from "@/components/tb/Stages";
import { Student } from "@/components/tb/Student";
import { BtnLink, Eyebrow, Panel } from "@/components/tb/ui";
import { IMPROVED_PAIRS, REPORT_1, REPORT_2 } from "@/data/demo";
import { getTopic } from "@/data/topics";
import { useSession } from "@/lib/session-context";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/progress/$topic")({
  head: ({ params }) =>
    meta(
      `Your progress: ${getTopic(params.topic).title}`,
      "Compare your first and second teaching sessions and see how your understanding grew.",
    ),
  component: Progress,
});

function Progress() {
  const { topic } = Route.useParams();
  const { state } = useSession();
  const a = state[topic]?.attempts;
  const r1 = a?.[0]?.report ?? REPORT_1,
    r2 = a?.[1]?.report ?? REPORT_2;
  const chart = [
    { name: "Run 1", score: r1.overall, ...r1.categories },
    { name: "Run 2", score: r2.overall, ...r2.categories },
  ];
  const resolved = r1.misconceptions.filter((m) => !r2.misconceptions.includes(m));
  return (
    <Shell>
      <StageIndicator current={4} />
      <div className="mt-8 border-4 border-foreground bg-secondary paper p-6 shadow-lift md:p-10">
        <div className="flex flex-col items-center gap-8 md:flex-row">
          <div className="flex items-center gap-4">
            <ScoreRing value={r1.overall} label="run 1" size={120} tone="muted" />
            <ArrowRight className="h-6 w-6 text-primary" />
            <ScoreRing value={r2.overall} label="run 2" size={160} tone="accent" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <Eyebrow>{getTopic(topic).title}</Eyebrow>
            <h1 className="mt-4 flex flex-wrap items-center justify-center gap-3 text-2xl leading-[1.6] md:justify-start md:text-3xl">
              +{r2.overall - r1.overall} XP · Level up!{" "}
              <PartyPopper className="h-8 w-8 text-primary" />
            </h1>
            <p className="mt-3 text-2xl leading-tight text-secondary-foreground">
              You went from guessing to explaining. That jump matters more than any single score.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Panel>
          <h2 className="mb-6 text-sm leading-relaxed">Stat upgrades</h2>
          <CategoryBars scores={r2.categories} previous={r1.categories} />
        </Panel>
        <Panel>
          <h2 className="mb-5 text-sm leading-relaxed">Experience gained</h2>
          <div className="h-60 text-base">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="name"
                  stroke="var(--muted-foreground)"
                  fontSize={14}
                  fontFamily="VT323"
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="var(--muted-foreground)"
                  fontSize={14}
                  fontFamily="VT323"
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "2px solid var(--foreground)",
                    borderRadius: 0,
                    fontFamily: "VT323",
                  }}
                />
                <Line
                  type="linear"
                  dataKey="score"
                  name="Overall"
                  stroke="var(--primary)"
                  strokeWidth={4}
                  dot={{ r: 5, fill: "var(--accent)", stroke: "var(--foreground)", strokeWidth: 2 }}
                />
                <Line
                  type="linear"
                  dataKey="depth"
                  name="Depth"
                  stroke="var(--accent)"
                  strokeWidth={3}
                  dot={false}
                />
                <Line
                  type="linear"
                  dataKey="accuracy"
                  name="Accuracy"
                  stroke="var(--warning)"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel className="mt-6">
        <h2 className="text-sm leading-relaxed">Dialogue upgrades</h2>
        <div className="mt-5 space-y-5">
          {IMPROVED_PAIRS.map((p) => (
            <div key={p.before} className="grid gap-4 md:grid-cols-2">
              <div className="border-2 border-foreground bg-muted p-4">
                <div className="font-display text-[8px] uppercase text-muted-foreground">
                  Before
                </div>
                <p className="mt-2 text-2xl italic leading-tight text-muted-foreground">
                  “{p.before}”
                </p>
              </div>
              <div className="border-4 border-success bg-secondary p-4">
                <div className="font-display text-[8px] uppercase text-primary">After</div>
                <p className="mt-2 text-2xl italic leading-tight">“{p.after}”</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <Panel>
          <h3 className="text-[10px] leading-relaxed">Traps cleared</h3>
          <ul className="mt-4 space-y-3 text-xl leading-tight">
            {resolved.map((m) => (
              <li key={m} className="flex gap-2">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-success" />
                <s className="text-muted-foreground">{m}</s>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h3 className="text-[10px] leading-relaxed">Still locked</h3>
          <ul className="mt-4 space-y-3 text-xl leading-tight">
            {r2.missing.map((m) => (
              <li key={m} className="flex gap-2">
                <CircleDashed className="mt-1 h-4 w-4 shrink-0 text-warning" />
                {m}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h3 className="text-[10px] leading-relaxed">Next quest</h3>
          <ul className="mt-4 list-square space-y-2 pl-5 text-xl leading-tight">
            {r2.recommendations.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-14 flex flex-col items-center border-4 border-foreground bg-card p-8 text-center shadow-lift">
        <Student mood="excited" size={150} />
        <p className="mt-6 max-w-2xl font-display text-xl leading-[1.8]">
          You didn't just memorise it. You learned how to teach it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <BtnLink to="/map">Back to the map</BtnLink>
        </div>
      </div>
    </Shell>
  );
}
