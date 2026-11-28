import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Flag, Star } from "lucide-react";
import { useState } from "react";
import { Companion } from "@/components/tb/Companion";
import { ForcePairDiagram } from "@/components/tb/ForcePair";
import { TrainingAnimation } from "@/components/tb/TrainingAnimation";
import { Shell } from "@/components/tb/Shell";
import { StageIndicator } from "@/components/tb/Stages";
import { Btn, BtnLink, Eyebrow } from "@/components/tb/ui";
import { getCharacterForTopic } from "@/data/characters";
import { getLesson } from "@/data/lessons";
import { getTraining } from "@/data/training";
import { getTopic } from "@/data/topics";
import { checkpointPassed, trainingComplete } from "@/lib/training";
import { meta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn/$topic")({
  head: ({ params }) =>
    meta(
      `Training quest: ${getTopic(params.topic).title}`,
      `Learn ${getTopic(params.topic).title} one step at a time, clear checkpoints and prepare to teach your apprentice.`,
    ),
  component: Learn,
});

function Learn() {
  const { topic } = Route.useParams();
  return <TrainingQuest key={topic} topic={topic} />;
}

function TrainingQuest({ topic }: { topic: string }) {
  const t = getTopic(topic);
  const l = getLesson(t.title, t.id);
  const character = getCharacterForTopic(topic);
  const steps = getTraining(topic, t.title);
  const [current, setCurrent] = useState(0);
  const [cleared, setCleared] = useState<number[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const step = steps[current];
  if (!step) return null;
  const passed = checked && checkpointPassed(step, choice);
  const complete = trainingComplete(steps, cleared);
  const available = Math.min(cleared.length, steps.length - 1);

  function goTo(index: number) {
    if (index > available || index < 0) return;
    setCurrent(index);
    setChoice(null);
    setChecked(false);
    setShowCompletion(false);
  }

  function checkAnswer() {
    if (!step || choice === null) return;
    setChecked(true);
    if (checkpointPassed(step, choice))
      setCleared((previous) => (previous.includes(current) ? previous : [...previous, current]));
  }

  return (
    <Shell fullScreen wide>
      <StageIndicator current={0} />
      <header className="training-header flex items-end justify-between gap-3 border-b-2 border-foreground">
        <div className="min-w-0">
          <Eyebrow>Training quest · {character.realm}</Eyebrow>
          <h1 className="mt-3 text-lg leading-loose sm:text-2xl">{t.title}</h1>
        </div>
        <p className="flex shrink-0 items-center gap-2 font-display text-[9px] leading-loose text-primary">
          <Star className="h-4 w-4 text-accent" />
          {cleared.length} / {steps.length} checkpoints
        </p>
      </header>

      <div className="training-layout">
        <section className="training-stage" aria-label="Current training stage">
          <div className="training-companion flex items-center gap-2">
            <Companion id={character.id} mood={complete ? "excited" : "curious"} size={64} />
            <p className="font-display text-[9px] text-primary">{character.name}</p>
          </div>
          {showCompletion && complete ? (
            <div className="training-completion border-y-4 border-foreground py-8">
              <div className="flex gap-2 text-accent">
                {steps.map((_, index) => (
                  <Star key={index} className="h-7 w-7 fill-current" />
                ))}
              </div>
              <h2 className="mt-5 text-xl leading-loose">Training complete!</h2>
              <p className="mt-4 text-2xl">
                {character.name} is waiting. Take your new knowledge into the encounter.
              </p>
              <ul className="mt-5 space-y-2">
                {steps.map((item) => (
                  <li key={item.title} className="flex gap-2 text-xl">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-success" />
                    {item.objective}
                  </li>
                ))}
              </ul>
              <BtnLink
                to="/teach/$topic"
                params={{ topic }}
                search={{ attempt: 1 }}
                className="mt-6"
              >
                <Flag className="h-4 w-4" />
                Meet {character.name}
                <ArrowRight className="h-4 w-4" />
              </BtnLink>
              <Btn variant="ghost" className="mt-3" onClick={() => goTo(0)}>
                <BookOpen className="h-4 w-4" />
                Review training
              </Btn>
            </div>
          ) : (
            <>
              <div className="training-stage-heading">
                <Eyebrow>
                  Stage {current + 1} of {steps.length} · {step.objective}
                </Eyebrow>
                <h2 className="mt-3 text-lg leading-loose">{step.title}</h2>
              </div>
              <div className="training-content">
                <div className="training-lesson">
                  {step.animation && (
                    <TrainingAnimation key={current} kind={step.animation} completed={passed} />
                  )}
                  <p className="training-explanation mt-4 text-2xl leading-snug">
                    {step.explanation}
                  </p>
                  {!step.animation && (
                    <div className="my-5 border-l-4 border-accent bg-secondary px-4 py-3">
                      <p className="font-display text-[9px] leading-loose text-primary">
                        {step.example.title}
                      </p>
                      <p className="mt-1 text-xl leading-snug">{step.example.text}</p>
                    </div>
                  )}
                  {step.diagram === "force-pair" && (
                    <div className="mb-6">
                      <ForcePairDiagram />
                    </div>
                  )}
                </div>
                <div className="training-checkpoint">
                  <fieldset className="border-t-2 border-foreground pt-4">
                    <legend className="pr-3 font-display text-[9px] uppercase text-primary">
                      Checkpoint
                    </legend>
                    <p className="mb-3 text-2xl leading-tight">{step.question}</p>
                    <div className="space-y-2">
                      {step.choices.map((answer, index) => (
                        <label
                          key={answer}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 border-2 px-4 py-3 text-xl leading-tight transition-colors",
                            choice === index
                              ? "border-primary bg-secondary"
                              : "border-border bg-card",
                            passed && choice === index && "border-success",
                          )}
                        >
                          <input
                            type="radio"
                            name={`checkpoint-${current}`}
                            value={index}
                            checked={choice === index}
                            disabled={passed}
                            onChange={() => {
                              setChoice(index);
                              setChecked(false);
                            }}
                            className="mt-1 h-4 w-4 shrink-0 accent-primary"
                          />
                          <span>{answer}</span>
                          {passed && choice === index && (
                            <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-success" />
                          )}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {checked && (
                    <div
                      role="status"
                      className={cn(
                        "training-feedback mt-4 border-l-4 px-4 py-3",
                        passed ? "border-success bg-secondary" : "border-warning bg-card",
                      )}
                    >
                      <p className="font-display text-[9px] leading-loose">
                        {passed ? "Checkpoint cleared!" : "Not quite — try again"}
                      </p>
                      <p className="mt-2 text-xl leading-snug">
                        {passed ? step.feedback : step.hint}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="training-controls flex flex-wrap items-center justify-between gap-3">
                <Btn variant="ghost" disabled={current === 0} onClick={() => goTo(current - 1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Btn>
                {passed || cleared.includes(current) ? (
                  <Btn
                    onClick={() => {
                      if (current === steps.length - 1) setShowCompletion(true);
                      else goTo(current + 1);
                    }}
                  >
                    {current === steps.length - 1 ? "Finish training" : "Next stage"}
                    <ArrowRight className="h-4 w-4" />
                  </Btn>
                ) : (
                  <Btn onClick={checkAnswer} disabled={choice === null}>
                    <Check className="h-4 w-4" />
                    Check answer
                  </Btn>
                )}
              </div>
            </>
          )}
          <details className="training-notes border-t border-border">
            <summary className="cursor-pointer text-lg text-muted-foreground">
              Field notes · key terms
            </summary>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              {l.terms.map((term) => (
                <div key={term.term}>
                  <dt className="font-display text-[8px] leading-loose text-primary">
                    {term.term}
                  </dt>
                  <dd className="mt-1 text-lg text-muted-foreground">{term.def}</dd>
                </div>
              ))}
            </dl>
          </details>
        </section>
      </div>
    </Shell>
  );
}
