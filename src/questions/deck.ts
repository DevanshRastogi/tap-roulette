// Drawing cards without repeats. Pure functions so they can be tested and persisted easily.
import type { Card, CardKind, CategoryId } from './categories';

/** Card ids already shown, per category. */
export type DeckHistory = Partial<Record<CategoryId, string[]>>;

export type DrawFilter = 'truth' | 'dare' | 'any';

export interface DrawOptions {
  cards: readonly Card[];
  enabled: ReadonlySet<CategoryId>;
  /** Adult categories only count when this is true. */
  adultAllowed: boolean;
  adultCategories: ReadonlySet<CategoryId>;
  filter: DrawFilter;
  history: DeckHistory;
  rng?: () => number;
}

export interface DrawResult {
  card: Card | null;
  history: DeckHistory;
}

function kindMatches(kind: CardKind, filter: DrawFilter) {
  return filter === 'any' || kind === filter;
}

export function eligibleCards(opts: Omit<DrawOptions, 'history' | 'rng'>): Card[] {
  return opts.cards.filter(
    (c) =>
      opts.enabled.has(c.category) &&
      (opts.adultAllowed || !opts.adultCategories.has(c.category)) &&
      kindMatches(c.kind, opts.filter),
  );
}

export function drawCard(opts: DrawOptions): DrawResult {
  const rng = opts.rng ?? Math.random;
  const pool = eligibleCards(opts);
  if (pool.length === 0) return { card: null, history: opts.history };

  const used = new Set(Object.values(opts.history).flat());
  let fresh = pool.filter((c) => !used.has(c.id));
  let history = opts.history;

  if (fresh.length === 0) {
    // Everything in this pool has been seen: reshuffle just the ids in this pool.
    const poolIds = new Set(pool.map((c) => c.id));
    history = Object.fromEntries(
      Object.entries(history).map(([cat, ids]) => [cat, (ids ?? []).filter((id) => !poolIds.has(id))]),
    );
    fresh = pool;
  }

  const card = fresh[Math.floor(rng() * fresh.length)];
  return {
    card,
    history: { ...history, [card.category]: [...(history[card.category] ?? []), card.id] },
  };
}
