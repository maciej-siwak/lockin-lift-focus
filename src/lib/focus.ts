/** Departures this short are treated as accidental app switches. */
export const ACCIDENTAL_SWITCH_MS = 1000;

const FREQUENCY_POINTS_PER_BREAK = 5;
const FREQUENCY_BASELINE_MINUTES = 30;
const FREQUENCY_PENALTY_CAP = 30;

/** A departure counts as a focus break only when it lasted longer than an accidental switch. */
export function isCountedBreak(awayMs: number): boolean {
  return awayMs > ACCIDENTAL_SWITCH_MS;
}

/** One interval per departure, even when blur and visibility events overlap. */
export class FocusTracker {
  private awayStart: number | null = null;
  private totalAway = 0;
  private totalBreaks = 0;

  leave(now: number) {
    if (this.awayStart === null) this.awayStart = now;
  }

  returnAt(now: number): number | null {
    if (this.awayStart === null) return null;
    const elapsed = Math.max(0, now - this.awayStart);
    this.awayStart = null;
    this.totalAway += elapsed;
    if (isCountedBreak(elapsed)) this.totalBreaks += 1;
    return elapsed;
  }

  snapshot(now: number) {
    const pending = this.awayStart === null ? 0 : Math.max(0, now - this.awayStart);
    return { awayMs: this.totalAway + pending, breaks: this.totalBreaks + (isCountedBreak(pending) ? 1 : 0) };
  }
}

/**
 * Focus score, 0–100.
 * - Time away: subtract the percentage of the session spent away (session length includes time away).
 * - Frequency: subtract 5 points per break, normalised to a 30-minute session
 *   (sessions shorter than 30 minutes are treated as 30 minutes), capped at 30 points.
 */
export function computeFocusScore(input: { breaks: number; awayMs: number; durationMs: number }): number {
  const duration = Math.max(0, input.durationMs);
  const away = Math.max(0, Math.min(input.awayMs, duration));
  const awayPenalty = duration > 0 ? (away / duration) * 100 : 0;
  const minutes = Math.max(FREQUENCY_BASELINE_MINUTES, duration / 60_000);
  const frequencyPenalty = Math.min(
    FREQUENCY_PENALTY_CAP,
    Math.max(0, input.breaks) * FREQUENCY_POINTS_PER_BREAK * (FREQUENCY_BASELINE_MINUTES / minutes),
  );
  return Math.max(0, Math.min(100, Math.round(100 - awayPenalty - frequencyPenalty)));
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
