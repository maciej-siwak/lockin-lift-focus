import { describe, expect, it } from "vitest";
import { computeFocusScore, focusLabel, FocusTracker, formatAway, isCountedBreak, secondsUntil } from "@/lib/focus";

describe("Focus score", () => {
  it("starts at 100 with no exits", () => {
    expect(computeFocusScore({ breaks: 0, longBreaks: 0 })).toBe(100);
  });
  it("deducts exactly five points per exit", () => {
    expect(computeFocusScore({ breaks: 1, longBreaks: 0 })).toBe(95);
    expect(computeFocusScore({ breaks: 4, longBreaks: 0 })).toBe(80);
  });
  it("deducts another five once per long exit", () => {
    expect(computeFocusScore({ breaks: 1, longBreaks: 1 })).toBe(90);
    expect(computeFocusScore({ breaks: 3, longBreaks: 2 })).toBe(75);
  });
  it("clamps scores at zero", () => {
    expect(computeFocusScore({ breaks: 30, longBreaks: 30 })).toBe(0);
  });
  it("counts only exits longer than one second", () => {
    expect(isCountedBreak(999)).toBe(false);
    expect(isCountedBreak(1000)).toBe(false);
    expect(isCountedBreak(1001)).toBe(true);
  });
  it.each([
    [100, "session.perfect"], [99, "session.focused"], [80, "session.focused"],
    [79, "session.slightlyDistracted"], [60, "session.slightlyDistracted"],
    [59, "session.distracted"], [0, "session.distracted"],
  ])("labels score %s correctly", (score, key) => {
    expect(focusLabel(score).key).toBe(key);
  });
});

describe("Away intervals", () => {
  it.each([[60_000, 95], [60_001, 90], [600_000, 90]])(
    "scores a single %s ms exit as %s, with no per-minute penalty", (duration, score) => {
      const tracker = new FocusTracker();
      tracker.leave(0);
      expect(computeFocusScore(tracker.snapshot(duration))).toBe(score);
      tracker.returnAt(duration);
      expect(computeFocusScore(tracker.snapshot(duration + 100_000))).toBe(score);
    },
  );
  it("does not combine short exits into one long exit", () => {
    const tracker = new FocusTracker();
    tracker.leave(0);
    tracker.returnAt(40_000);
    tracker.leave(50_000);
    tracker.returnAt(90_000);
    expect(computeFocusScore(tracker.snapshot(100_000))).toBe(90);
    expect(tracker.snapshot(100_000).longBreaks).toBe(0);
  });
  it("counts overlapping departure signals once from the first signal", () => {
    const tracker = new FocusTracker();
    tracker.leave(0);
    tracker.leave(500);
    expect(tracker.returnAt(2200)).toBe(2200);
    expect(tracker.returnAt(2500)).toBeNull();
    expect(tracker.snapshot(3000)).toEqual({ awayMs: 2200, breaks: 1, longBreaks: 0 });
  });

  it("does not infer an exit from a delayed foreground tick", () => {
    expect(new FocusTracker().snapshot(120_000)).toEqual({ awayMs: 0, breaks: 0, longBreaks: 0 });
  });

  it("records each exit separately and excludes time spent reading the notice", () => {
    const tracker = new FocusTracker();
    tracker.leave(10_000);
    expect(tracker.returnAt(144_000)).toBe(134_000);
    expect(tracker.snapshot(200_000)).toEqual({ awayMs: 134_000, breaks: 1, longBreaks: 1 });
    tracker.leave(200_000);
    expect(tracker.returnAt(202_000)).toBe(2000);
    expect(tracker.snapshot(250_000)).toEqual({ awayMs: 136_000, breaks: 2, longBreaks: 1 });
  });

  it("includes an ongoing exit in a saved snapshot without double counting", () => {
    const tracker = new FocusTracker();
    tracker.leave(1000);
    expect(tracker.snapshot(3000)).toEqual({ awayMs: 2000, breaks: 1, longBreaks: 0 });
    expect(tracker.returnAt(3000)).toBe(2000);
    expect(tracker.snapshot(3000)).toEqual({ awayMs: 2000, breaks: 1, longBreaks: 0 });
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
