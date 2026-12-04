import { describe, expect, it } from '@jest/globals';

import {
  arrowTarget,
  flipCoin,
  generateNumbers,
  landingIndex,
  rollDice,
  wheelTarget,
} from '../src/games/gameMath';

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('wheel', () => {
  it('reads the segment under the top pointer', () => {
    // 4 segments of 90°. Unrotated, segment 0 starts at the pointer.
    expect(landingIndex(0, 4)).toBe(0);
    // Rotating clockwise by 10° brings the end of the last segment under the pointer.
    expect(landingIndex(10, 4)).toBe(3);
    expect(landingIndex(-10, 4)).toBe(0);
    expect(landingIndex(-100, 4)).toBe(1);
    expect(landingIndex(720 - 100, 4)).toBe(1);
  });

  it('always lands on the requested segment and keeps spinning forward', () => {
    const rng = seeded(7);
    for (const n of [2, 3, 5, 8, 12, 24]) {
      let current = 0;
      for (let i = 0; i < 50; i++) {
        const index = Math.floor(rng() * n);
        const target = wheelTarget(current, index, n, rng);
        expect(target).toBeGreaterThan(current + 360 * 4);
        expect(landingIndex(target, n)).toBe(index);
        current = target;
      }
    }
  });
});

describe('arrow', () => {
  it('spins at least four full turns forward', () => {
    const rng = seeded(3);
    let a = 0;
    for (let i = 0; i < 20; i++) {
      const next = arrowTarget(a, rng);
      expect(next - a).toBeGreaterThanOrEqual(4 * 360);
      a = next;
    }
  });
});

describe('generateNumbers', () => {
  it('stays inside the range, and swaps min/max if reversed', () => {
    const r = generateNumbers({ min: 10, max: 1, count: 50, unique: false }, seeded(1));
    expect(r.ok).toBe(true);
    if (r.ok) for (const n of r.numbers) expect(n >= 1 && n <= 10).toBe(true);
  });

  it('can produce every number in a small range', () => {
    const r = generateNumbers({ min: 1, max: 6, count: 6, unique: true }, seeded(2));
    expect(r.ok && [...r.numbers].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('refuses impossible unique requests and bad counts', () => {
    expect(generateNumbers({ min: 1, max: 3, count: 4, unique: true }).ok).toBe(false);
    expect(generateNumbers({ min: 1, max: 3, count: 0, unique: false }).ok).toBe(false);
    expect(generateNumbers({ min: NaN, max: 3, count: 1, unique: false }).ok).toBe(false);
    expect(generateNumbers({ min: 1.5, max: 1.7, count: 1, unique: false }).ok).toBe(false);
  });
});

describe('coin and dice', () => {
  it('flips both sides with a fair-ish split', () => {
    const rng = seeded(9);
    let heads = 0;
    for (let i = 0; i < 2000; i++) if (flipCoin(rng) === 'heads') heads++;
    expect(heads).toBeGreaterThan(900);
    expect(heads).toBeLessThan(1100);
  });

  it('rolls the right number of dice with faces 1-6', () => {
    const rolls = rollDice(500, seeded(4));
    expect(rolls).toHaveLength(500);
    expect(new Set(rolls)).toEqual(new Set([1, 2, 3, 4, 5, 6]));
  });
});
