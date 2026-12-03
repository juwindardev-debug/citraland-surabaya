import { describe, it, expect } from "vitest";
import { animationsAllowed, readMotionEnv } from "@/lib/motion-policy";

describe("motion policy", () => {
  it("animations allowed unless reduced motion", () => {
    expect(animationsAllowed({ reducedMotion: false })).toBe(true);
    expect(animationsAllowed({ reducedMotion: true })).toBe(false);
  });
  it("readMotionEnv returns a boolean shape in jsdom", () => {
    const env = readMotionEnv();
    expect(typeof env.reducedMotion).toBe("boolean");
  });
});
