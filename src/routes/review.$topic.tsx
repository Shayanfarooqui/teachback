import { createFileRoute } from "@tanstack/react-router";
import { Mic } from "lucide-react";
import { Shell } from "@/components/tb/Shell";
import { StageIndicator } from "@/components/tb/Stages";
import { Student } from "@/components/tb/Student";
import { BtnLink, Eyebrow } from "@/components/tb/ui";
import { GAPS } from "@/data/demo";
import { getTopic } from "@/data/topics";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/review/$topic")({
  head: ({ params }) =>
    meta(
      `Targeted review: ${getTopic(params.topic).title}`,
      "A short, personalised review of just the ideas you struggled to explain.",
    ),
  component: Review,
});

function Review() {
  const { topic } = Route.useParams();
  return (
    <Shell>
      <StageIndicator current={2} />
      <div className="mt-8 flex items-center gap-6 border-4 border-foreground bg-secondary p-6 shadow-lift">
        <div className="hidden sm:block">
          <Student mood="thinking" size={110} />
        </div>
        <div>
          <Eyebrow>Recovery shrine · {getTopic(topic).title}</Eyebrow>
          <h1 className="mt-4 text-2xl leading-[1.6] md:text-3xl">Repair your skill tree.</h1>
          <p className="mt-3 text-2xl leading-tight text-secondary-foreground">
            Just these {GAPS.length} hidden gaps tripped you up. Unlock them, then challenge Pip
            again.
          </p>
        </div>
      </div>
      <div className="mt-10 space-y-8">
        {GAPS.map((g, i) => (
          <article
            key={g.id}
            className="animate-rise overflow-hidden border-2 border-foreground bg-card shadow-soft"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-center gap-4 border-b-2 border-foreground bg-primary px-6 py-4 text-primary-foreground">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-primary-foreground bg-accent font-display text-[9px] text-accent-foreground">
                {i + 1}
              </span>
              <h2 className="text-[11px] leading-relaxed">{g.struggled}</h2>
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-3">
              <div>
                <h3 className="font-display text-[8px] uppercase leading-relaxed text-muted-foreground">
                  Why it matters
                </h3>
                <p className="mt-2 text-xl leading-tight">{g.why}</p>
              </div>
              <div>
                <h3 className="font-display text-[8px] uppercase leading-relaxed text-muted-foreground">
                  The simple version
                </h3>
                <p className="mt-2 text-xl leading-tight">{g.simple}</p>
              </div>
              <div className="border-2 border-foreground bg-secondary p-4">
                <h3 className="font-display text-[8px] uppercase leading-relaxed text-secondary-foreground">
                  Picture it
                </h3>
                <p className="mt-2 text-xl leading-tight">{g.example}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 border-t-2 border-dashed border-foreground bg-background px-6 py-4 text-xl leading-tight">
              <Mic className="h-5 w-5 shrink-0 text-primary" />
              <span>
                <strong>Teaching challenge:</strong> {g.challenge}
              </span>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-10 flex justify-center">
        <BtnLink
          to="/teach/$topic"
          params={{ topic }}
          search={{ attempt: 2 }}
          className="px-10 py-4"
        >
          Rematch: teach again
        </BtnLink>
      </div>
    </Shell>
  );
}
