/** Departures this short are treated as accidental app switches. */
export const ACCIDENTAL_SWITCH_MS = 1000;

const POINTS_PER_BREAK = 5;
const LONG_BREAK_MS = 60_000;

/** A departure counts as a focus break only when it lasted longer than an accidental switch. */
export function isCountedBreak(awayMs: number): boolean {
  return awayMs > ACCIDENTAL_SWITCH_MS;
}

/** One interval per departure, even when blur and visibility events overlap. */
export class FocusTracker {
  private awayStart: number | null = null;
  private totalAway = 0;
  private totalBreaks = 0;
  private totalLongBreaks = 0;

  leave(now: number) {
    if (this.awayStart === null) this.awayStart = now;
  }

  returnAt(now: number): number | null {
    if (this.awayStart === null) return null;
    const elapsed = Math.max(0, now - this.awayStart);
    this.awayStart = null;
    this.totalAway += elapsed;
    if (isCountedBreak(elapsed)) this.totalBreaks += 1;
    if (elapsed > LONG_BREAK_MS) this.totalLongBreaks += 1;
    return elapsed;
  }

  snapshot(now: number) {
    const pending = this.awayStart === null ? 0 : Math.max(0, now - this.awayStart);
    return {
      awayMs: this.totalAway + pending,
      breaks: this.totalBreaks + (isCountedBreak(pending) ? 1 : 0),
      longBreaks: this.totalLongBreaks + (pending > LONG_BREAK_MS ? 1 : 0),
    };
  }
}

/** Deduct 5 per exit, plus 5 once for each exit longer than 60 seconds. */
export function computeFocusScore(input: { breaks: number; longBreaks: number }): number {
  const breaks = Math.max(0, input.breaks);
  const longBreaks = Math.max(0, Math.min(input.longBreaks, breaks));
  return Math.max(0, 100 - POINTS_PER_BREAK * (breaks + longBreaks));
}

/** Shared score bands for session completion and history. */
export function focusLabel(score: number): { key: string; tone: string } {
  if (score >= 100) return { key: "session.perfect", tone: "text-primary" };
  if (score >= 80) return { key: "session.focused", tone: "text-foreground" };
  if (score >= 60) return { key: "session.slightlyDistracted", tone: "text-foreground" };
  return { key: "session.distracted", tone: "text-muted-foreground" };
}

/** Whole seconds left until a scheduled finish time, never negative. */
export function secondsUntil(endsAt: number, now: number = Date.now()): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

/** "45s", "2m 14s", "1h 05m" */
export function formatAway(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
