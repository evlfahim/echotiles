// Best-time records: pure functions over plain data. UI owns localStorage.
export interface BestRecord {
  /** Best (lowest) completion time in ms per level */
  bestTimeMs: Record<number, number>;
  /** Best score per level */
  bestScore: Record<number, number>;
}

export function emptyBest(): BestRecord {
  return { bestTimeMs: {}, bestScore: {} };
}

/** Update records with a completed run; returns a NEW record. */
export function recordResult(
  best: BestRecord,
  level: number,
  timeMs: number,
  score: number,
): BestRecord {
  const prevTime = best.bestTimeMs[level];
  const prevScore = best.bestScore[level];
  return {
    bestTimeMs: {
      ...best.bestTimeMs,
      [level]: prevTime === undefined ? timeMs : Math.min(prevTime, timeMs),
    },
    bestScore: {
      ...best.bestScore,
      [level]: prevScore === undefined ? score : Math.max(prevScore, score),
    },
  };
}

/** Format milliseconds as m:ss.t */
export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms));
  const m = Math.floor(total / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const t = Math.floor((total % 1000) / 100);
  return `${m}:${String(s).padStart(2, '0')}.${t}`;
}
