// Pure maths for the mini-games. No React, so it can be unit-tested.
export type Rng = () => number;

const mod = (a: number, n: number) => ((a % n) + n) % n;

// ---- Wheel ------------------------------------------------------------------
// Segment i covers [i * seg, (i + 1) * seg) degrees, clockwise from 12 o'clock.
// The wheel is rotated clockwise by `rotation` degrees; the pointer is fixed at the top.

/** Index of the segment under the top pointer for a given wheel rotation. */
export function landingIndex(rotation: number, segments: number): number {
  const seg = 360 / segments;
  const atPointer = mod(-rotation, 360);
  return Math.min(segments - 1, Math.floor(atPointer / seg));
}

/**
 * Rotation to animate to (always further clockwise than `current`) so the wheel lands on
 * `index`, somewhere safely inside that segment rather than on a border.
 */
export function wheelTarget(
  current: number,
  index: number,
  segments: number,
  rng: Rng = Math.random,
  extraTurns = 5,
): number {
  const seg = 360 / segments;
  // Point inside the segment, kept 15% away from each edge.
  const within = seg * (0.15 + rng() * 0.7);
  const desiredMod = mod(-(index * seg + within), 360);
  const delta = mod(desiredMod - mod(current, 360), 360);
  return current + extraTurns * 360 + delta;
}

// ---- Arrow ------------------------------------------------------------------

/** Next resting angle for the spinning arrow: several full turns plus a random direction. */
export function arrowTarget(current: number, rng: Rng = Math.random, minTurns = 4): number {
  const turns = minTurns + Math.floor(rng() * 3);
  return current + turns * 360 + rng() * 360;
}

// ---- Number -----------------------------------------------------------------

export interface NumberRequest {
  min: number;
  max: number;
  count: number;
  unique: boolean;
}

export type NumberResult = { ok: true; numbers: number[] } | { ok: false; error: string };

export function generateNumbers(req: NumberRequest, rng: Rng = Math.random): NumberResult {
  const { count, unique } = req;
  if (![req.min, req.max, count].every(Number.isFinite)) {
    return { ok: false, error: 'Enter whole numbers in every box.' };
  }
  const min = Math.ceil(Math.min(req.min, req.max));
  const max = Math.floor(Math.max(req.min, req.max));
  if (min > max) return { ok: false, error: 'There are no whole numbers in that range.' };
  if (count < 1 || count > 100) return { ok: false, error: 'Pick between 1 and 100 numbers.' };
  const size = max - min + 1;
  if (unique && count > size) {
    return { ok: false, error: `Only ${size} different numbers exist between ${min} and ${max}.` };
  }

  const numbers: number[] = [];
  if (unique) {
    const used = new Set<number>();
    while (numbers.length < count) {
      const n = min + Math.floor(rng() * size);
      if (!used.has(n)) {
        used.add(n);
        numbers.push(n);
      }
    }
  } else {
    for (let i = 0; i < count; i++) numbers.push(min + Math.floor(rng() * size));
  }
  return { ok: true, numbers };
}

// ---- Coin & dice --------------------------------------------------------------

export type CoinSide = 'heads' | 'tails';

export function flipCoin(rng: Rng = Math.random): CoinSide {
  return rng() < 0.5 ? 'heads' : 'tails';
}

export function rollDice(count: number, rng: Rng = Math.random): number[] {
  return Array.from({ length: count }, () => 1 + Math.floor(rng() * 6));
}
