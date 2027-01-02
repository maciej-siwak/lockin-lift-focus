import { describe, expect, it } from "vitest";
import { computeFocusScore, FocusTracker, formatAway, isCountedBreak, secondsUntil } from "@/lib/focus";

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

  it("penalizes more exits even when total time away is identical", () => {
    expect(computeFocusScore({ breaks: 1, awayMs: 3 * MIN, durationMs: 60 * MIN })).toBe(93);
    expect(computeFocusScore({ breaks: 4, awayMs: 3 * MIN, durationMs: 60 * MIN })).toBe(85);
  });

  it("penalizes longer absences even with the same number of exits", () => {
    expect(computeFocusScore({ breaks: 2, awayMs: 3 * MIN, durationMs: 60 * MIN })).toBe(90);
    expect(computeFocusScore({ breaks: 2, awayMs: 12 * MIN, durationMs: 60 * MIN })).toBe(75);
  });

  it("counts only departures longer than one second", () => {
    expect(isCountedBreak(999)).toBe(false);
    expect(isCountedBreak(1000)).toBe(false);
    expect(isCountedBreak(1001)).toBe(true);
  });
});

describe("Away intervals", () => {
  it("counts overlapping departure signals once from the first signal", () => {
    const tracker = new FocusTracker();
    tracker.leave(0);
    tracker.leave(500);
    expect(tracker.returnAt(2200)).toBe(2200);
    expect(tracker.returnAt(2500)).toBeNull();
    expect(tracker.snapshot(3000)).toEqual({ awayMs: 2200, breaks: 1 });
  });

  it("does not infer an exit from a delayed foreground tick", () => {
    expect(new FocusTracker().snapshot(120_000)).toEqual({ awayMs: 0, breaks: 0 });
  });

  it("records each exit separately and excludes time spent reading the notice", () => {
    const tracker = new FocusTracker();
    tracker.leave(10_000);
    expect(tracker.returnAt(144_000)).toBe(134_000);
    expect(tracker.snapshot(200_000)).toEqual({ awayMs: 134_000, breaks: 1 });
    tracker.leave(200_000);
    expect(tracker.returnAt(202_000)).toBe(2000);
    expect(tracker.snapshot(250_000)).toEqual({ awayMs: 136_000, breaks: 2 });
  });

  it("includes an ongoing exit in a saved snapshot without double counting", () => {
    const tracker = new FocusTracker();
    tracker.leave(1000);
    expect(tracker.snapshot(3000)).toEqual({ awayMs: 2000, breaks: 1 });
    expect(tracker.returnAt(3000)).toBe(2000);
    expect(tracker.snapshot(3000)).toEqual({ awayMs: 2000, breaks: 1 });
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
