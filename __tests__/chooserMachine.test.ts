import { describe, expect, it } from '@jest/globals';
import {
  COUNTDOWN_MS,
  ChooserAction,
  ChooserState,
  DEFAULT_CONFIG,
  MAX_PLAYERS,
  PickConfig,
  SUSPENSE_MS,
  chooserReducer,
  computeOutcome,
  initialState,
  suspenseHighlight,
} from '../src/chooser/chooserMachine';

function run(state: ChooserState, actions: ChooserAction[]): ChooserState {
  return actions.reduce(chooserReducer, state);
}

const down = (id: string, now: number, x = 100, y = 100): ChooserAction => ({
  type: 'DOWN',
  pointerId: id,
  x,
  y,
  now,
});
const up = (id: string, now: number): ChooserAction => ({ type: 'UP', pointerId: id, now });

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('hold mode', () => {
  it('needs two fingers before counting down', () => {
    let s = run(initialState(), [down('a', 0)]);
    expect(s.phase).toBe('collecting');
    s = chooserReducer(s, { type: 'TICK', now: 10_000 });
    expect(s.phase).toBe('collecting');
    s = chooserReducer(s, down('b', 10_000));
    expect(s.phase).toBe('countdown');
    expect(s.countdownStartedAt).toBe(10_000);
  });

  it('restarts the countdown when a finger is added or lifted', () => {
    let s = run(initialState(), [down('a', 0), down('b', 0)]);
    s = chooserReducer(s, { type: 'TICK', now: 2000 });
    s = chooserReducer(s, down('c', 2000));
    expect(s.countdownStartedAt).toBe(2000);
    s = chooserReducer(s, { type: 'TICK', now: 2000 + COUNTDOWN_MS - 1 });
    expect(s.phase).toBe('countdown');
    s = chooserReducer(s, up('c', 4500));
    expect(s.countdownStartedAt).toBe(4500);
    expect(s.players).toHaveLength(2);
  });

  it('drops back to collecting when only one finger is left', () => {
    const s = run(initialState(), [down('a', 0), down('b', 0), up('b', 500)]);
    expect(s.phase).toBe('collecting');
    expect(s.countdownStartedAt).toBeNull();
  });

  it('picks after the countdown, then shows the result after suspense', () => {
    let s = run(initialState(), [down('a', 0), down('b', 0), down('c', 0)]);
    s = chooserReducer(s, { type: 'TICK', now: COUNTDOWN_MS });
    expect(s.phase).toBe('choosing');
    expect(s.outcome?.winners).toHaveLength(1);
    expect(['a', 'b', 'c']).toContain(s.outcome!.winners[0]);
    s = chooserReducer(s, { type: 'TICK', now: COUNTDOWN_MS + SUSPENSE_MS });
    expect(s.phase).toBe('result');
  });

  it('keeps lifted fingers on screen during the result and resets on the next touch', () => {
    let s = run(initialState(), [down('a', 0), down('b', 0)]);
    s = run(s, [
      { type: 'TICK', now: COUNTDOWN_MS },
      { type: 'TICK', now: COUNTDOWN_MS + SUSPENSE_MS },
      up('a', 6000),
    ]);
    expect(s.players).toHaveLength(2);
    // Touching while someone is still holding does nothing.
    expect(chooserReducer(s, down('z', 6100))).toBe(s);
    s = chooserReducer(s, up('b', 6200));
    s = chooserReducer(s, down('a', 7000));
    expect(s.phase).toBe('collecting');
    expect(s.players.map((p) => p.id)).toEqual(['a']);
    expect(s.outcome).toBeNull();
  });

  it('ignores extra fingers past the cap and duplicate downs', () => {
    let s = initialState();
    for (let i = 0; i < MAX_PLAYERS + 3; i++) s = chooserReducer(s, down(String(i), 0));
    s = chooserReducer(s, down('0', 0));
    expect(s.players).toHaveLength(MAX_PLAYERS);
  });

  it('SYNC removes fingers the OS no longer reports', () => {
    let s = run(initialState(), [down('a', 0), down('b', 0), down('c', 0)]);
    s = chooserReducer(s, { type: 'SYNC', activeIds: ['a', 'b'], now: 100 });
    expect(s.players.map((p) => p.id)).toEqual(['a', 'b']);
  });

  it('gives every player a different colour', () => {
    let s = initialState();
    for (let i = 0; i < MAX_PLAYERS; i++) s = chooserReducer(s, down(String(i), 0));
    expect(new Set(s.players.map((p) => p.colorIndex)).size).toBe(MAX_PLAYERS);
  });
});

describe('tap mode', () => {
  const tapConfig: PickConfig = { ...DEFAULT_CONFIG, mode: 'tap' };

  it('adds markers on tap, ignores lifting, and removes a marker tapped again', () => {
    let s = run(initialState(tapConfig), [
      down('mouse', 0, 50, 50),
      up('mouse', 10),
      down('mouse', 20, 300, 300),
      up('mouse', 30),
    ]);
    expect(s.players).toHaveLength(2);
    expect(s.phase).toBe('collecting');
    s = chooserReducer(s, down('mouse', 40, 55, 52));
    expect(s.players).toHaveLength(1);
  });

  it('only picks on GO with at least two players', () => {
    let s = run(initialState(tapConfig), [down('m', 0, 50, 50)]);
    expect(chooserReducer(s, { type: 'GO', now: 1 })).toBe(s);
    s = chooserReducer(s, down('m', 2, 300, 300));
    s = chooserReducer(s, { type: 'TICK', now: 100_000 });
    expect(s.phase).toBe('collecting');
    s = chooserReducer(s, { type: 'GO', now: 5 });
    expect(s.phase).toBe('choosing');
  });

  it('starts a new round on tap after the result', () => {
    let s = run(initialState(tapConfig), [down('m', 0, 50, 50), down('m', 0, 300, 300)]);
    s = run(s, [
      { type: 'GO', now: 0 },
      { type: 'TICK', now: SUSPENSE_MS },
    ]);
    expect(s.phase).toBe('result');
    s = chooserReducer(s, down('m', SUSPENSE_MS + 10, 200, 200));
    expect(s.players).toHaveLength(1);
    expect(s.outcome).toBeNull();
  });
});

describe('computeOutcome', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

  it('single: the winner is always one of the players, and every player can win', () => {
    const seen = new Set<string>();
    const rng = seeded(42);
    for (let i = 0; i < 500; i++) {
      const o = computeOutcome(ids, { ...DEFAULT_CONFIG, type: 'single' }, rng);
      expect(o.winners).toHaveLength(1);
      expect(ids).toContain(o.winners[0]);
      seen.add(o.winners[0]);
    }
    expect(seen.size).toBe(ids.length);
  });

  it('multiple: picks distinct winners and always leaves someone out', () => {
    const o = computeOutcome(ids, { ...DEFAULT_CONFIG, type: 'multiple', winners: 3 });
    expect(new Set(o.winners).size).toBe(3);
    const capped = computeOutcome(['a', 'b'], { ...DEFAULT_CONFIG, type: 'multiple', winners: 5 });
    expect(capped.winners).toHaveLength(1);
  });

  it('ranked: covers every player exactly once', () => {
    const o = computeOutcome(ids, { ...DEFAULT_CONFIG, type: 'ranked' });
    expect([...o.winners].sort()).toEqual(ids);
  });

  it('teams: balanced within one', () => {
    for (const teams of [2, 3, 4]) {
      const o = computeOutcome(ids, { ...DEFAULT_CONFIG, type: 'teams', teams });
      const sizes = Array.from({ length: o.teamCount }, (_, t) =>
        ids.filter((id) => o.teams[id] === t).length,
      );
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
      expect(Object.keys(o.teams)).toHaveLength(ids.length);
    }
  });

  it('teams: never more teams than players', () => {
    const o = computeOutcome(['a', 'b'], { ...DEFAULT_CONFIG, type: 'teams', teams: 4 });
    expect(o.teamCount).toBe(2);
  });
});

describe('suspenseHighlight', () => {
  it('always lands on the chosen player', () => {
    const ids = ['a', 'b', 'c', 'd'];
    for (const w of ids) {
      expect(suspenseHighlight(ids, w, SUSPENSE_MS)).toBe(w);
    }
  });

  it('moves through other players before landing', () => {
    const ids = ['a', 'b', 'c'];
    const seen = new Set<string | null>();
    for (let t = 0; t <= SUSPENSE_MS; t += 20) seen.add(suspenseHighlight(ids, 'b', t));
    expect(seen.size).toBe(3);
  });
});
