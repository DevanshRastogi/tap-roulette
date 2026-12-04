import { describe, expect, it } from '@jest/globals';
import { CATEGORIES, CategoryId } from '../src/questions/categories';
import { DeckHistory, DrawFilter, drawCard } from '../src/questions/deck';
import { ALL_CARDS } from '../src/questions/questions';

const adultCategories = new Set<CategoryId>(CATEGORIES.filter((c) => c.adult).map((c) => c.id));
const defaultEnabled = new Set<CategoryId>(CATEGORIES.filter((c) => c.defaultOn).map((c) => c.id));

function drawMany(n: number, enabled: Set<CategoryId>, filter: DrawFilter, adultAllowed = false) {
  let history: DeckHistory = {};
  const cards = [];
  for (let i = 0; i < n; i++) {
    const r = drawCard({ cards: ALL_CARDS, enabled, adultAllowed, adultCategories, filter, history });
    history = r.history;
    cards.push(r.card);
  }
  return cards;
}

describe('question content', () => {
  it('has unique ids and roughly 300 cards', () => {
    const ids = ALL_CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ALL_CARDS.length).toBeGreaterThanOrEqual(300);
  });

  it('has at least 35 cards in every category', () => {
    for (const cat of CATEGORIES) {
      expect(ALL_CARDS.filter((c) => c.category === cat.id).length).toBeGreaterThanOrEqual(35);
    }
  });

  it('has no duplicate texts', () => {
    const texts = ALL_CARDS.map((c) => c.text.toLowerCase());
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe('drawCard', () => {
  it('never repeats a card until the pool is used up', () => {
    const enabled = new Set<CategoryId>(['dare']);
    const poolSize = ALL_CARDS.filter((c) => c.category === 'dare').length;
    const cards = drawMany(poolSize, enabled, 'any');
    expect(new Set(cards.map((c) => c!.id)).size).toBe(poolSize);
    // The next draw reshuffles instead of failing.
    const more = drawMany(poolSize + 1, enabled, 'any');
    expect(more[poolSize]).not.toBeNull();
  });

  it('only draws from enabled categories', () => {
    const enabled = new Set<CategoryId>(['wyr', 'deep']);
    for (const c of drawMany(60, enabled, 'any')) expect(enabled.has(c!.category)).toBe(true);
  });

  it('excludes 18+ cards by default, even if the category is switched on', () => {
    const enabled = new Set<CategoryId>([...defaultEnabled, 'spicy']);
    expect(defaultEnabled.has('spicy')).toBe(false);
    for (const c of drawMany(ALL_CARDS.length, enabled, 'any', false)) {
      expect(c!.category).not.toBe('spicy');
    }
  });

  it('includes 18+ cards once allowed', () => {
    const cards = drawMany(40, new Set<CategoryId>(['spicy']), 'any', true);
    expect(cards.every((c) => c!.category === 'spicy')).toBe(true);
  });

  it('respects truth/dare filters', () => {
    for (const c of drawMany(50, defaultEnabled, 'dare')) expect(c!.kind).toBe('dare');
    for (const c of drawMany(50, defaultEnabled, 'truth')) expect(c!.kind).toBe('truth');
  });

  it('returns null when nothing matches', () => {
    const r = drawCard({
      cards: ALL_CARDS,
      enabled: new Set<CategoryId>(['nhie']),
      adultAllowed: false,
      adultCategories,
      filter: 'dare',
      history: {},
    });
    expect(r.card).toBeNull();
  });
});
