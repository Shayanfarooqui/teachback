import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Report, Turn } from "@/data/demo";

const schema = z.object({
  overall: z.number().describe("0-100 overall teaching score"),
  categories: z.object({
    accuracy: z.number(),
    clarity: z.number(),
    depth: z.number(),
    examples: z.number(),
  }),
  explained: z
    .array(z.string())
    .describe("Concepts the teacher explained correctly, short phrases"),
  missing: z.array(z.string()).describe("Key concepts not covered"),
  misconceptions: z
    .array(z.string())
    .describe("Incorrect statements the teacher made; empty if none"),
  struggles: z.array(
    z.object({
      quote: z.string().describe("Exact quote from the teacher"),
      note: z.string().describe("Short friendly correction"),
    }),
  ),
  recommendations: z.array(z.string()),
  concepts: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        mastery: z.enum(["understood", "partial", "missing"]),
      }),
    )
    .describe("Exactly 6 core concepts of the topic, first is the most fundamental"),
});

const POS = [
  [50, 14],
  [20, 42],
  [80, 42],
  [20, 78],
  [80, 78],
  [50, 92],
] as const;

export const assessTranscript = createServerFn({ method: "POST" })
  .inputValidator((d: { topic: string; attempt: number; transcript: Turn[] }) => d)
  .handler(async ({ data }): Promise<{ report: Report | null; error?: string }> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { report: null, error: "AI is not configured." };
    const teacher = data.transcript
      .filter((t) => t.speaker === "user")
      .map((t) => t.text.trim())
      .join(" ");
    if (teacher.length < 20) return { report: null, error: "Not enough was said to analyse." };
    const { createOpenAI } = await import("@ai-sdk/openai");
    const { streamText, Output } = await import("ai");
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });
    const transcript = data.transcript
      .map((t) => `${t.speaker === "user" ? "TEACHER" : "PIP (student)"}: ${t.text}`)
      .join("\n");
    try {
      const result = streamText({
        model: provider.responses("openai/gpt-6-astra"),
        maxRetries: 0,
        output: Output.object({ schema }),
        system:
          "You assess how well a learner taught a topic to a curious AI student named Pip (Feynman technique). Judge only the TEACHER lines for scientific accuracy, clarity, depth and use of examples. Be encouraging but honest; scores are illustrative estimates. Quotes in struggles must be verbatim teacher text. Keep every phrase short.",
        prompt: `Topic: ${data.topic}\nSession attempt: ${data.attempt}\n\nTranscript:\n${transcript}`,
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            store: false,
            include: ["reasoning.encrypted_content"],
          },
        },
      });
      const o = await result.output;
      const concepts = o.concepts
        .slice(0, 6)
        .map((c, i) => ({ ...c, id: c.id || `c${i}`, x: POS[i]![0], y: POS[i]![1] }));
      const ids = concepts.map((c) => c.id);
      const pairs: [number, number][] = [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 4],
        [3, 5],
        [4, 5],
      ];
      const edges = pairs
        .filter(([a, b]) => ids[a] && ids[b])
        .map(([a, b]) => [ids[a]!, ids[b]!] as [string, string]);
      const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
      return {
        report: {
          ...o,
          overall: clamp(o.overall),
          categories: {
            accuracy: clamp(o.categories.accuracy),
            clarity: clamp(o.categories.clarity),
            depth: clamp(o.categories.depth),
            examples: clamp(o.categories.examples),
          },
          concepts,
          edges,
        },
      };
    } catch (e) {
      console.error("assess failed", e);
      const status = (e as { statusCode?: number }).statusCode;
      return {
        report: null,
        error:
          status === 402
            ? "Out of AI credits — showing a sample report."
            : status === 429
              ? "AI is busy — showing a sample report."
              : "AI analysis failed — showing a sample report.",
      };
    }
  });
