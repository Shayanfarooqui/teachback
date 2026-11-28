import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Lightbulb,
  Quote,
} from "lucide-react";
import { CategoryBars, MasteryMap, ScoreRing } from "@/components/tb/Charts";
import { Shell } from "@/components/tb/Shell";
import { StageIndicator } from "@/components/tb/Stages";
import { BtnLink, Eyebrow, Panel } from "@/components/tb/ui";
import { REPORT_1, REPORT_2 } from "@/data/demo";
import { getTopic } from "@/data/topics";
import { useSession } from "@/lib/session-context";
import { meta } from "@/lib/meta";
import { lastAssessmentNote } from "@/services/live-assessment";

export const Route = createFileRoute("/report/$topic")({
  validateSearch: (s: Record<string, unknown>): { attempt: number } => ({
    attempt: Number(s["attempt"]) === 2 ? 2 : 1,
  }),
  head: ({ params }) =>
    meta(
      `Knowledge-gap report: ${getTopic(params.topic).title}`,
      "See what you explained well, what's missing and where you got stuck.",
    ),
  component: ReportPage,
});

function ReportPage() {
  const { topic } = Route.useParams();
  const { attempt } = Route.useSearch();
  const { state } = useSession();
  const r = state[topic]?.attempts[attempt - 1]?.report ?? (attempt === 2 ? REPORT_2 : REPORT_1);
  const t = getTopic(topic);
  return (
    <Shell>
      <StageIndicator current={2} />
      <div className="mt-8 flex flex-col items-start gap-8 border-4 border-foreground bg-secondary p-6 shadow-lift md:flex-row md:items-center md:p-8">
        <ScoreRing value={r.overall} label="estimated" size={180} />
        <div className="flex-1">
          <Eyebrow>
            Quest report · Session {attempt} · {t.title}
          </Eyebrow>
          <h1 className="mt-4 text-2xl leading-[1.6] md:text-3xl">
            {r.overall >= 80 ? "Pip really gets it now!" : "Pip found some hidden gaps."}
          </h1>
          <p className="mt-4 text-xl leading-tight text-secondary-foreground">
            This is an illustrative estimate of how well your explanation came across — not a formal
            or scientifically validated grade.
          </p>
          {lastAssessmentNote && (
            <p className="mt-3 text-lg text-destructive">{lastAssessmentNote}</p>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Panel>
          <h2 className="mb-6 text-sm leading-relaxed">Battle stats</h2>
          <CategoryBars scores={r.categories} />
        </Panel>
        <Panel>
          <h2 className="mb-4 text-sm leading-relaxed">Concept skill tree</h2>
          <MasteryMap nodes={r.concepts} edges={r.edges} />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <List
          title="Skills landed"
          items={r.explained}
          icon={<CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-success" />}
        />
        <List
          title="Still locked"
          items={r.missing}
          icon={<CircleDashed className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />}
        />
        <List
          title="Enemy traps"
          items={r.misconceptions.length ? r.misconceptions : ["None spotted — great work!"]}
          icon={<AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-destructive" />}
        />
      </div>

      <Panel className="mt-6">
        <h2 className="text-sm leading-relaxed">Battle replay: stuck moments</h2>
        <div className="mt-5 space-y-5">
          {r.struggles.map((s) => (
            <div key={s.quote} className="flex gap-3 border-l-8 border-warning bg-background p-3">
              <Quote className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-2xl italic leading-tight">“{s.quote}”</p>
                <p className="mt-1 text-lg text-muted-foreground">{s.note}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="mt-6 bg-secondary">
        <h2 className="flex items-center gap-3 text-sm leading-relaxed">
          <Lightbulb className="h-5 w-5" /> Next move
        </h2>
        <ul className="mt-4 list-square space-y-2 pl-6 text-xl leading-tight">
          {r.recommendations.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Panel>

      <div className="mt-8 flex justify-end">
        {attempt === 1 ? (
          <BtnLink to="/review/$topic" params={{ topic }}>
            Visit recovery shrine <ArrowRight className="h-4 w-4" />
          </BtnLink>
        ) : (
          <BtnLink to="/progress/$topic" params={{ topic }}>
            Claim level-up <ArrowRight className="h-4 w-4" />
          </BtnLink>
        )}
      </div>
    </Shell>
  );
}

function List({ title, items, icon }: { title: string; items: string[]; icon: React.ReactNode }) {
  return (
    <Panel>
      <h3 className="text-[10px] leading-relaxed">{title}</h3>
      <ul className="mt-4 space-y-3 text-xl leading-tight">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            {icon}
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
