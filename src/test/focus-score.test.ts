import { describe, expect, it } from "vitest";
import { computeFocusScore, formatAway, isCountedBreak, secondsUntil } from "@/lib/focus";

const MIN = 60_000;

describe("Focus score", () => {
  it("is 100 with no breaks", () => {
    expect(computeFocusScore({ breaks: 0, awayMs: 0, durationMs: 60 * MIN })).toBe(100);
  });

  it("is 90 for two breaks totalling three minutes in a 60-minute workout", () => {
    expect(computeFocusScore({ breaks: 2, awayMs: 3 * MIN, durationMs: 60 * MIN })).toBe(90);
  });

  it("is 50 for ten breaks totalling 15 minutes in a 60-minute workout", () => {
    expect(computeFocusScore({ breaks: 10, awayMs: 15 * MIN, durationMs: 60 * MIN })).toBe(50);
  });

  it("caps the frequency penalty at 30 points", () => {
    expect(computeFocusScore({ breaks: 50, awayMs: 0, durationMs: 60 * MIN })).toBe(70);
  });

  it("treats workouts shorter than 30 minutes as 30 minutes for the frequency penalty", () => {
    // 10-minute workout, one break of one minute: 10% away + 5 points, not 15 points.
    expect(computeFocusScore({ breaks: 1, awayMs: 1 * MIN, durationMs: 10 * MIN })).toBe(85);
  });

  it("never goes below 0", () => {
    expect(computeFocusScore({ breaks: 20, awayMs: 58 * MIN, durationMs: 60 * MIN })).toBe(0);
  });

  it("ignores departures of three seconds or less as breaks", () => {
    expect(isCountedBreak(3000)).toBe(false);
    expect(isCountedBreak(3001)).toBe(true);
  });
});

describe("Countdowns", () => {
  it("are derived from the scheduled finish time", () => {
    expect(secondsUntil(100_000, 10_000)).toBe(90);
    expect(secondsUntil(100_000, 99_100)).toBe(1);
    expect(secondsUntil(100_000, 250_000)).toBe(0);
  });

  it("formats time away", () => {
    expect(formatAway(134_000)).toBe("2m 14s");
    expect(formatAway(45_000)).toBe("45s");
  });
});
