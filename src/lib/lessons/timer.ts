/**
 * Active study time tracker that ignores hidden tabs, blurred windows,
 * and idle periods longer than the configured threshold.
 */
export const DEFAULT_IDLE_TIMEOUT_MS = 60_000;
export const MAX_TICK_DELTA_MS = 5_000;

export class ActiveStudyTimer {
  private accumulatedMs: number;
  private lastTickAt: number;
  private lastInteractionAt: number;
  private active: boolean;
  private readonly idleTimeoutMs: number;

  constructor(initialSeconds = 0, now = Date.now(), idleTimeoutMs = DEFAULT_IDLE_TIMEOUT_MS) {
    this.accumulatedMs = Math.max(0, initialSeconds) * 1000;
    this.lastTickAt = now;
    this.lastInteractionAt = now;
    this.active = true;
    this.idleTimeoutMs = idleTimeoutMs;
  }

  setActive(active: boolean, now = Date.now()): void {
    this.tick(now);
    this.active = active;
    this.lastTickAt = now;
    if (active) {
      this.lastInteractionAt = now;
    }
  }

  recordInteraction(now = Date.now()): void {
    this.tick(now);
    this.lastInteractionAt = now;
  }

  tick(now = Date.now()): number {
    if (!this.active) {
      this.lastTickAt = now;
      return this.getElapsedSeconds();
    }

    const rawDelta = Math.max(0, now - this.lastTickAt);
    const idleElapsed = now - this.lastInteractionAt;

    if (idleElapsed <= this.idleTimeoutMs) {
      // Clamp per-tick delta so sleeping laptops or throttled background timers never spike study time
      this.accumulatedMs += Math.min(rawDelta, MAX_TICK_DELTA_MS);
    }

    this.lastTickAt = now;
    return this.getElapsedSeconds();
  }

  getElapsedSeconds(): number {
    return Math.floor(this.accumulatedMs / 1000);
  }

  reset(initialSeconds = 0, now = Date.now()): void {
    this.accumulatedMs = Math.max(0, initialSeconds) * 1000;
    this.lastTickAt = now;
    this.lastInteractionAt = now;
  }
}

export function formatStudyDuration(seconds: number, isAr = false): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) {
    return isAr ? `${secs} ث` : `${secs}s`;
  }
  if (secs === 0) {
    return isAr ? `${mins} د` : `${mins}m`;
  }
  return isAr ? `${mins} د ${secs} ث` : `${mins}m ${secs}s`;
}
