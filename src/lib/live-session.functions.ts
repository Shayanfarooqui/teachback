import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const input = z.object({
  topic: z.string().max(120),
  attempt: z.union([z.literal(1), z.literal(2)]),
  character: z.enum(["pip", "bram", "sylva", "orion"]),
});

export const startLiveSession = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const { createLiveSession } = await import("./live-relay.server");
    return createLiveSession(data);
  });
