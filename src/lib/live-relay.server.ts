import { getCharacter } from "@/data/characters";
import process from "node:process";

const agentVariables = {
  pip: "ELEVENLABS_AGENT_PIP",
  bram: "ELEVENLABS_AGENT_BRAM",
  sylva: "ELEVENLABS_AGENT_SYLVA",
  orion: "ELEVENLABS_AGENT_ORION",
} as const;

export type LiveConfig = {
  agentId: string;
  dynamicVariables: Record<string, string>;
};

export type LiveSessionResult =
  | {
      session: { conversationToken: string; dynamicVariables: Record<string, string> };
      error?: never;
    }
  | { session: null; error: string };

// Vite only exposes VITE_* variables automatically. Load local server secrets
// in development, without adding them to the browser bundle or production build.
if (import.meta.env.DEV && import.meta.env.MODE !== "test") {
  try {
    process.loadEnvFile(".env.local");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw new Error("Could not load .env.local. Check the file's format and permissions.");
    }
  }
}

export function getLiveConfig(request?: { url?: string }): LiveConfig {
  const params = new URL(request?.url ?? "/", "http://local").searchParams;
  const character = getCharacter(params.get("character"));
  const variable = agentVariables[character.id];
  const agentId = process.env[variable]?.trim();
  if (!agentId || agentId.startsWith("REPLACE_")) {
    throw new Error(
      `Voice is not configured for ${character.name}. Set ${variable} in .env.local and restart the app. Demo mode still works.`,
    );
  }
  const topic =
    (params.get("topic") ?? "").slice(0, 120).replace(/[^\p{L}\p{N} '’,.:()-]/gu, "") ||
    "a science topic";
  const rematch = params.get("attempt") === "2";
  return {
    agentId,
    dynamicVariables: {
      topic,
      attempt_note: rematch
        ? "This is the second lesson. Earlier you were left confused; focus your questions on the gaps and check the tricky parts carefully."
        : "",
      name: character.name,
      title: character.title,
      realm: character.realm,
      personality: character.personality,
      speech: character.speech,
      struggle: character.struggle,
      opening: rematch ? character.rematchGreeting : character.greeting,
    },
  };
}

export async function createLiveSession(input: {
  topic: string;
  attempt: number;
  character: string;
}): Promise<LiveSessionResult> {
  const key = process.env["ELEVENLABS_API_KEY"]?.trim();
  if (!key || key.startsWith("REPLACE_")) {
    return {
      session: null,
      error:
        "Voice is not configured. Set ELEVENLABS_API_KEY in .env.local and restart the app. Demo mode still works.",
    };
  }
  let config: LiveConfig;
  try {
    const query = new URLSearchParams({
      topic: input.topic,
      attempt: String(input.attempt),
      character: input.character,
    });
    config = getLiveConfig({ url: `http://local/?${query}` });
  } catch (error) {
    return { session: null, error: (error as Error).message };
  }
  try {
    const url = new URL("https://api.elevenlabs.io/v1/convai/conversation/token");
    url.searchParams.set("agent_id", config.agentId);
    const response = await fetch(url, {
      headers: { "xi-api-key": key },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!response.ok) {
      const error =
        response.status === 401 || response.status === 403
          ? "ElevenLabs denied access. Check the API key's Agents permissions and agent access."
          : response.status === 404
            ? "ElevenLabs could not find this character's agent. Check its ID in .env.local."
            : response.status === 429
              ? "ElevenLabs is busy or its call limit was reached. Wait a moment and retry."
              : "ElevenLabs could not start the call. Check your account credits and retry.";
      return { session: null, error };
    }
    const body: unknown = await response.json();
    if (
      !body ||
      typeof body !== "object" ||
      !("token" in body) ||
      typeof body.token !== "string" ||
      !body.token
    ) {
      return { session: null, error: "ElevenLabs returned an invalid session. Retry the call." };
    }
    return {
      session: { conversationToken: body.token, dynamicVariables: config.dynamicVariables },
    };
  } catch {
    // Provider errors can include credentials/URLs. Return only safe UI text.
    return { session: null, error: "Could not reach ElevenLabs. Check your connection and retry." };
  }
}

// Compatibility only: Shayan's pending cleanup removes these old imports.
// The new hook never opens /api/live; no gateway or API key is used here.
export type LiveSocket = {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onMessage(handler: (data: unknown) => void): void;
  onClose(handler: () => void): void;
  onError(handler: () => void): void;
};
export type LiveExecutionContext = { waitUntil(task: Promise<unknown>): void };
export type LiveConnector = (
  url: string,
  headers: Record<string, string>,
  signal: AbortSignal,
) => Promise<LiveSocket>;
export function handleLiveRequest(_request: Request): Response {
  return new Response("Voice now uses the ElevenLabs session function.", { status: 410 });
}
export function validateLiveUpgrade(
  _request: Request,
  _options: { allowMissingOrigin?: boolean } = {},
): Response {
  return handleLiveRequest(_request);
}
export function bindLiveConnection(
  browser: LiveSocket,
  _config: LiveConfig,
  _context: LiveExecutionContext,
  _connect: LiveConnector,
): void {
  browser.close(1000, "Use the ElevenLabs session function");
}
