import { describe, expect, it } from "vitest";
import { microphoneErrorMessage } from "@/hooks/use-live-voice";

describe("microphone startup errors", () => {
  it("explains how to recover when Chrome denies microphone permission", () => {
    expect(microphoneErrorMessage(new DOMException("Permission denied", "NotAllowedError"))).toBe(
      "Chrome blocked your microphone. Allow microphone access in the address bar, then try again.",
    );
  });

  it("explains how to recover when Chrome cannot find a microphone", () => {
    expect(microphoneErrorMessage(new DOMException("Device missing", "NotFoundError"))).toBe(
      "Chrome could not find a microphone. Connect one and check your computer's sound input settings.",
    );
  });

  it("preserves unexpected startup error details", () => {
    expect(microphoneErrorMessage(new Error("Voice network setup timed out"))).toBe(
      "Voice network setup timed out",
    );
  });
});
