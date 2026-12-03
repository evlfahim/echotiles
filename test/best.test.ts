import { describe, it, expect } from 'vitest';
import { emptyBest, recordResult, formatTime } from '../src/core/best';

describe('best records', () => {
  it('records first result', () => {
    const b = recordResult(emptyBest(), 1, 5000, 1000);
    expect(b.bestTimeMs[1]).toBe(5000);
    expect(b.bestScore[1]).toBe(1000);
  });

  it('keeps the best (lowest time, highest score)', () => {
    let b = recordResult(emptyBest(), 1, 5000, 1000);
    b = recordResult(b, 1, 7000, 800);
    expect(b.bestTimeMs[1]).toBe(5000);
    expect(b.bestScore[1]).toBe(1000);
    b = recordResult(b, 1, 4000, 1200);
    expect(b.bestTimeMs[1]).toBe(4000);
    expect(b.bestScore[1]).toBe(1200);
  });

  it('does not mutate the input', () => {
    const b = emptyBest();
    recordResult(b, 1, 1000, 100);
    expect(b.bestTimeMs[1]).toBeUndefined();
  });

  it('formats time as m:ss.t', () => {
    expect(formatTime(0)).toBe('0:00.0');
    expect(formatTime(65000)).toBe('1:05.0');
    expect(formatTime(123456)).toBe('2:03.4');
  });
});
