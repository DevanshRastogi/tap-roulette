// Pure game logic for the finger chooser. No React, no timers: the UI feeds it
// events (finger down / move / up, clock ticks) and renders whatever state comes back.

export type JoinMode = 'hold' | 'tap';
export type PickType = 'single' | 'multiple' | 'ranked' | 'teams';

export interface PickConfig {
  mode: JoinMode;
  type: PickType;
  /** Number of winners when type === 'multiple'. */
  winners: number;
  /** Number of teams when type === 'teams'. */
  teams: number;
}

export interface Player {
  id: string;
  x: number;
  y: number;
  colorIndex: number;
  /** False once the finger has lifted during/after a pick (hold mode). */
  down: boolean;
}

export type Phase = 'idle' | 'collecting' | 'countdown' | 'choosing' | 'result';

export interface Outcome {
  type: PickType;
  /** Winners. For 'ranked' this is the full order, 1st first. Empty for 'teams'. */
  winners: string[];
  /** Team index per player id (only for 'teams'). */
  teams: Record<string, number>;
  teamCount: number;
}

export interface ChooserState {
  phase: Phase;
  config: PickConfig;
  players: Player[];
  countdownStartedAt: number | null;
  choosingStartedAt: number | null;
  outcome: Outcome | null;
  nextColor: number;
  nextTapId: number;
}

export const MAX_PLAYERS = 10;
export const COUNTDOWN_MS = 3000;
export const SUSPENSE_MS = 1800;
/** In tap mode, tapping within this distance of a marker removes it. */
export const TAP_REMOVE_RADIUS = 44;
export const PALETTE_SIZE = 10;

export type Rng = () => number;

export type ChooserAction =
  | { type: 'DOWN'; pointerId: string; x: number; y: number; now: number }
  | { type: 'MOVE'; pointerId: string; x: number; y: number }
  | { type: 'UP'; pointerId: string; now: number }
  /** Native safety net: the full list of pointers the OS says are still down. */
  | { type: 'SYNC'; activeIds: string[]; now: number }
  | { type: 'TICK'; now: number; rng?: Rng }
  /** Tap mode: start the pick. */
  | { type: 'GO'; now: number; rng?: Rng }
  | { type: 'RESET' }
  | { type: 'SET_CONFIG'; config: PickConfig };

export const DEFAULT_CONFIG: PickConfig = { mode: 'hold', type: 'single', winners: 2, teams: 2 };

export function initialState(config: PickConfig = DEFAULT_CONFIG): ChooserState {
  return {
    phase: 'idle',
    config,
    players: [],
    countdownStartedAt: null,
    choosingStartedAt: null,
    outcome: null,
    nextColor: 0,
    nextTapId: 0,
  };
}

/** Fisher–Yates shuffle returning a new array. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function computeOutcome(ids: readonly string[], config: PickConfig, rng: Rng = Math.random): Outcome {
  const order = shuffle(ids, rng);
  switch (config.type) {
    case 'single':
      return { type: 'single', winners: order.slice(0, 1), teams: {}, teamCount: 0 };
    case 'multiple': {
      // Always leave at least one person out, otherwise the pick means nothing.
      const k = Math.max(1, Math.min(config.winners, ids.length - 1));
      return { type: 'multiple', winners: order.slice(0, k), teams: {}, teamCount: 0 };
    }
    case 'ranked':
      return { type: 'ranked', winners: order, teams: {}, teamCount: 0 };
    case 'teams': {
      const teamCount = Math.max(2, Math.min(config.teams, ids.length));
      const teams: Record<string, number> = {};
      order.forEach((id, i) => {
        teams[id] = i % teamCount;
      });
      return { type: 'teams', winners: [], teams, teamCount };
    }
  }
}

function freshRound(state: ChooserState): ChooserState {
  return { ...initialState(state.config), nextColor: state.nextColor, nextTapId: state.nextTapId };
}

/** Recompute idle/collecting/countdown after the set of fingers changed (hold mode). */
function afterFingerChange(state: ChooserState, now: number): ChooserState {
  const n = state.players.length;
  if (n === 0) return { ...state, phase: 'idle', countdownStartedAt: null };
  if (n === 1) return { ...state, phase: 'collecting', countdownStartedAt: null };
  // Any change restarts the countdown so a late finger is never left out.
  return { ...state, phase: 'countdown', countdownStartedAt: now };
}

function startChoosing(state: ChooserState, now: number, rng?: Rng): ChooserState {
  const ids = state.players.map((p) => p.id);
  return {
    ...state,
    phase: 'choosing',
    countdownStartedAt: null,
    choosingStartedAt: now,
    outcome: computeOutcome(ids, state.config, rng),
  };
}

function addPlayer(state: ChooserState, id: string, x: number, y: number): ChooserState {
  // Tap-mode markers are never "held", so a tap after the result can start a new round.
  const down = state.config.mode === 'hold';
  const player: Player = { id, x, y, colorIndex: state.nextColor % PALETTE_SIZE, down };
  return { ...state, players: [...state.players, player], nextColor: state.nextColor + 1 };
}

export function chooserReducer(state: ChooserState, action: ChooserAction): ChooserState {
  switch (action.type) {
    case 'SET_CONFIG':
      return initialState(action.config);

    case 'RESET':
      return freshRound(state);

    case 'DOWN': {
      const { mode } = state.config;
      // A new touch after the result (with every finger lifted) starts a new round.
      if (state.phase === 'result' && state.players.every((p) => !p.down)) {
        return chooserReducer(freshRound(state), action);
      }
      if (state.phase === 'choosing' || state.phase === 'result') return state;

      if (mode === 'tap') {
        const hit = state.players.find(
          (p) => Math.hypot(p.x - action.x, p.y - action.y) <= TAP_REMOVE_RADIUS,
        );
        if (hit) {
          const players = state.players.filter((p) => p !== hit);
          return { ...state, players, phase: players.length ? 'collecting' : 'idle' };
        }
        if (state.players.length >= MAX_PLAYERS) return state;
        const next = addPlayer(state, `tap-${state.nextTapId}`, action.x, action.y);
        return { ...next, nextTapId: state.nextTapId + 1, phase: 'collecting' };
      }

      if (state.players.some((p) => p.id === action.pointerId)) return state;
      if (state.players.length >= MAX_PLAYERS) return state;
      return afterFingerChange(addPlayer(state, action.pointerId, action.x, action.y), action.now);
    }

    case 'MOVE': {
      if (state.config.mode === 'tap') return state;
      const idx = state.players.findIndex((p) => p.id === action.pointerId && p.down);
      if (idx < 0) return state;
      const players = state.players.slice();
      players[idx] = { ...players[idx], x: action.x, y: action.y };
      return { ...state, players };
    }

    case 'UP': {
      if (state.config.mode === 'tap') return state;
      if (!state.players.some((p) => p.id === action.pointerId && p.down)) return state;
      if (state.phase === 'choosing' || state.phase === 'result') {
        // Keep the circle visible so the result still makes sense; just mark it lifted.
        return {
          ...state,
          players: state.players.map((p) =>
            p.id === action.pointerId && p.down ? { ...p, down: false } : p,
          ),
        };
      }
      return afterFingerChange(
        { ...state, players: state.players.filter((p) => p.id !== action.pointerId) },
        action.now,
      );
    }

    case 'SYNC': {
      if (state.config.mode === 'tap') return state;
      const active = new Set(action.activeIds);
      const stale = state.players.filter((p) => p.down && !active.has(p.id));
      return stale.reduce<ChooserState>(
        (s, p) => chooserReducer(s, { type: 'UP', pointerId: p.id, now: action.now }),
        state,
      );
    }

    case 'TICK': {
      if (state.phase === 'countdown' && state.countdownStartedAt !== null) {
        if (action.now - state.countdownStartedAt >= COUNTDOWN_MS) {
          return startChoosing(state, action.now, action.rng);
        }
        return state;
      }
      if (state.phase === 'choosing' && state.choosingStartedAt !== null) {
        if (action.now - state.choosingStartedAt >= SUSPENSE_MS) {
          return { ...state, phase: 'result' };
        }
      }
      return state;
    }

    case 'GO': {
      if (state.config.mode !== 'tap' || state.phase !== 'collecting') return state;
      if (state.players.length < 2) return state;
      return startChoosing(state, action.now, action.rng);
    }
  }
}

/** 0..1 progress of the countdown ring. */
export function countdownProgress(state: ChooserState, now: number): number {
  if (state.phase !== 'countdown' || state.countdownStartedAt === null) return 0;
  return Math.min(1, Math.max(0, (now - state.countdownStartedAt) / COUNTDOWN_MS));
}

/**
 * Which player the suspense highlight is on, `elapsed` ms into the choosing phase.
 * The highlight hops between players, slowing down, and always lands on `landOn`.
 */
export function suspenseHighlight(
  playerIds: readonly string[],
  landOn: string,
  elapsed: number,
  total: number = SUSPENSE_MS,
): string | null {
  const n = playerIds.length;
  if (n === 0) return null;
  const end = playerIds.indexOf(landOn);
  if (end < 0) return null;
  const hops = Math.max(n * 2, 10);
  // Ease-out: progress through hops slows as t -> 1.
  const t = Math.min(1, Math.max(0, elapsed / total));
  const eased = 1 - Math.pow(1 - t, 3);
  const hop = Math.min(hops, Math.floor(eased * hops));
  // Count backwards from the landing player so the final hop lands exactly on it.
  const idx = (((end - (hops - hop)) % n) + n) % n;
  return playerIds[idx];
}
