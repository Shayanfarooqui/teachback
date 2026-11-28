import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Report, Turn } from "@/data/demo";

const stringListSchema = z.array(z.string());
const strugglesSchema = z.array(z.object({ quote: z.string(), note: z.string() }));
const conceptsSchema = z
  .array(
    z.object({
      id: z.string(),
      label: z.string(),
      mastery: z.enum(["understood", "partial", "missing"]),
    }),
  )
  .max(6);

const POS = [
  [50, 14],
  [20, 42],
  [80, 42],
  [20, 78],
  [80, 78],
  [50, 92],
] as const;
const EDGE_POSITIONS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
];
const REQUIRED_FIELDS = ["overall", "accuracy", "clarity", "depth", "examples"] as const;

const scoreSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() ? Number(value) : value),
  z.number(),
);
const conversationIdSchema = z.string().regex(/^conv_[A-Za-z0-9]{1,128}$/);
const AGENT_ENV_NAMES = [
  "ELEVENLABS_AGENT_PIP",
  "ELEVENLABS_AGENT_BRAM",
  "ELEVENLABS_AGENT_SYLVA",
  "ELEVENLABS_AGENT_ORION",
] as const;

type AssessmentResult = { report: Report | null; error?: string };
type ConversationGetter = (conversationId: string, timeoutMs: number) => Promise<unknown>;
type DataCollectionResult = { name?: unknown; value?: unknown };

export interface ConversationAssessmentOptions {
  getConversation?: ConversationGetter;
  timeoutMs?: number;
  pollIntervalMs?: number;
  wait?: (ms: number) => Promise<void>;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function uniqueConceptId(requestedId: string, index: number, usedIds: Set<string>): string {
  const base = requestedId.trim() || `c${index}`;
  let id = base;
  let suffix = 1;
  while (usedIds.has(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  return id;
}

function parseJsonField<T>(value: unknown, schema: z.ZodType<T>): T {
  if (value == null) return schema.parse([]);
  if (typeof value !== "string") return schema.parse(value);
  const text = value
    .trim()
    .replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, "$1")
    .trim();
  return schema.parse(text ? JSON.parse(text) : []);
}

function collectFields(analysis: unknown): Record<string, unknown> {
  const parsed = z
    .object({
      dataCollectionResults: z.record(z.string(), z.unknown()).optional(),
      dataCollectionResultsList: z.array(z.unknown()).optional(),
    })
    .parse(analysis);
  const fields: Record<string, unknown> = {};

  for (const [key, raw] of Object.entries(parsed.dataCollectionResults ?? {})) {
    const result = raw as DataCollectionResult;
    const name = typeof result?.name === "string" ? result.name : key;
    fields[name] = result?.value;
  }
  for (const raw of parsed.dataCollectionResultsList ?? []) {
    const result = raw as DataCollectionResult;
    if (typeof result?.name === "string") fields[result.name] = result.value;
  }

  for (const name of REQUIRED_FIELDS) {
    if (!(name in fields)) throw new Error(`Missing analysis field: ${name}`);
  }
  return fields;
}

/** Convert ElevenLabs post-call data collection fields into the app's stable Report shape. */
export function analysisToReport(analysis: unknown): Report {
  const fields = collectFields(analysis);
  const scores = z
    .object({
      overall: scoreSchema,
      accuracy: scoreSchema,
      clarity: scoreSchema,
      depth: scoreSchema,
      examples: scoreSchema,
    })
    .parse(fields);
  const rawConcepts = parseJsonField(fields["concepts"], conceptsSchema);
  const usedIds = new Set<string>();
  const concepts = rawConcepts.map((concept, index) => {
    const id = uniqueConceptId(concept.id, index, usedIds);
    usedIds.add(id);
    return { ...concept, id, x: POS[index]![0], y: POS[index]![1] };
  });
  const edges = EDGE_POSITIONS.filter(([from, to]) => concepts[from] && concepts[to]).map(
    ([from, to]) => [concepts[from]!.id, concepts[to]!.id] as [string, string],
  );

  return {
    overall: clamp(scores.overall),
    categories: {
      accuracy: clamp(scores.accuracy),
      clarity: clamp(scores.clarity),
      depth: clamp(scores.depth),
      examples: clamp(scores.examples),
    },
    explained: parseJsonField(fields["explained"], stringListSchema),
    missing: parseJsonField(fields["missing"], stringListSchema),
    misconceptions: parseJsonField(fields["misconceptions"], stringListSchema),
    struggles: parseJsonField(fields["struggles"], strugglesSchema),
    recommendations: parseJsonField(fields["recommendations"], stringListSchema),
    concepts,
    edges,
  };
}

async function getConversation(conversationId: string, timeoutMs: number): Promise<unknown> {
  const { getElevenLabsClient } = await import("./elevenlabs.server");
  return getElevenLabsClient().conversationalAi.conversations.get(conversationId, undefined, {
    timeoutInSeconds: Math.max(timeoutMs / 1_000, 0.001),
    maxRetries: 0,
  });
}

const defaultWait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Poll a completed ElevenLabs conversation and preserve the service's fallback result contract. */
export async function assessConversation(
  conversationId: string | undefined,
  options: ConversationAssessmentOptions = {},
): Promise<AssessmentResult> {
  if (!conversationId)
    return { report: null, error: "No voice conversation to analyse — showing a sample report." };

  // Reject malformed IDs before passing them into the provider's URL builder.
  if (!conversationIdSchema.safeParse(conversationId).success)
    return { report: null, error: "ElevenLabs analysis unavailable — showing a sample report." };

  const allowedAgentIds = new Set(
    AGENT_ENV_NAMES.map((name) => process.env[name]?.trim()).filter((id): id is string =>
      Boolean(id),
    ),
  );
  if (!allowedAgentIds.size)
    return { report: null, error: "ElevenLabs analysis unavailable — showing a sample report." };

  const fetchConversation = options.getConversation ?? getConversation;
  const timeoutMs = options.timeoutMs ?? 30_000;
  const pollIntervalMs = options.pollIntervalMs ?? 1_000;
  const wait = options.wait ?? defaultWait;
  const deadline = Date.now() + timeoutMs;

  try {
    while (true) {
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) {
        return { report: null, error: "ElevenLabs analysis timed out — showing a sample report." };
      }
      const conversation = z
        .object({ agentId: z.string(), status: z.string(), analysis: z.unknown().optional() })
        .parse(await fetchConversation(conversationId, remainingMs));
      if (!allowedAgentIds.has(conversation.agentId))
        return {
          report: null,
          error: "ElevenLabs analysis unavailable — showing a sample report.",
        };
      if (conversation.status === "failed") {
        return { report: null, error: "ElevenLabs analysis failed — showing a sample report." };
      }
      if (conversation.status === "done") {
        try {
          return { report: analysisToReport(conversation.analysis) };
        } catch (error) {
          console.error("invalid ElevenLabs analysis", error);
          return {
            report: null,
            error: "ElevenLabs returned invalid analysis — showing a sample report.",
          };
        }
      }
      await wait(Math.min(pollIntervalMs, Math.max(0, deadline - Date.now())));
    }
  } catch (error) {
    console.error("ElevenLabs assessment failed", error);
    return { report: null, error: "ElevenLabs analysis unavailable — showing a sample report." };
  }
}

export const assessTranscript = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { topic: string; attempt: number; transcript: Turn[]; conversationId?: string }) => data,
  )
  .handler(async ({ data }): Promise<AssessmentResult> => {
    const teacher = data.transcript
      .filter((turn) => turn.speaker === "user")
      .map((turn) => turn.text.trim())
      .join(" ");
    if (teacher.length < 20) return { report: null, error: "Not enough was said to analyse." };
    return assessConversation(data.conversationId);
  });
