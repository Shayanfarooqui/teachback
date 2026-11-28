import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import type { Character } from "@/data/characters";
import { Companion } from "./Companion";

const STEPS = [
  "Reading your explanation",
  "Checking the science",
  "Hunting for the gaps",
  "Scoring your clarity",
  "Writing your report",
];

/** Full-screen quest log shown while the AI scores a teaching session. */
export function AnalysisLoading({ character, lines }: { character: Character; lines: number }) {
  const [step, setStep] = useState(0);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const advance = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1500);
    const tick = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => {
      clearInterval(advance);
      clearInterval(tick);
    };
  }, []);

  const pct = Math.round(((step + 1) / (STEPS.length + 1)) * 100);
  const mm = String(Math.floor(secs / 60)).padStart(2, "0"),
    ss = String(secs % 60).padStart(2, "0");

  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <p className="font-display text-[9px] uppercase leading-loose text-encounter-gold">
        Analysing your lesson
      </p>
      <Companion id={character.id} mood="thinking" size={168} />
      <h2 className="font-display text-sm leading-loose text-encounter-text">
        {character.name} is thinking…
      </h2>
      <div
        className="loading-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Analysis progress"
      >
        <div style={{ width: `${pct}%` }} />
      </div>
      <ul className="loading-steps">
        {STEPS.map((s, i) => (
          <li key={s} data-state={i < step ? "done" : i === step ? "current" : "todo"}>
            {i < step ? (
              <Check aria-hidden className="h-4 w-4 shrink-0" />
            ) : (
              <span aria-hidden className="loading-diamond">
                ◆
              </span>
            )}
            <span>{s}</span>
          </li>
        ))}
      </ul>
      <p className="text-lg text-encounter-muted">
        {lines} lines of the lesson read · {mm}:{ss} elapsed
      </p>
      <p className="max-w-md text-lg leading-tight text-encounter-muted">
        Usually a few seconds. The score is an estimate, not a formal grade.
      </p>
    </div>
  );
}
