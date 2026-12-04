import { useMemo } from 'react';

import { useStore } from '@/settings/store';

import { CATEGORIES, Card, CategoryId } from './categories';
import { DrawFilter, drawCard } from './deck';
import { ALL_CARDS } from './questions';

const ADULT = new Set<CategoryId>(CATEGORIES.filter((c) => c.adult).map((c) => c.id));

export const EMPTY_MESSAGE: Record<DrawFilter, string> = {
  truth: 'No truth-style categories are switched on. Turn some on in Settings.',
  dare: 'No dare categories are switched on. Turn on Dare (or Spicy) in Settings.',
  any: 'Every question category is switched off. Turn some on in Settings.',
};

/** Draws a card from the enabled categories, never repeating until the deck runs out. */
export function useQuestionDraw() {
  const { settings, history, setHistory } = useStore();
  const enabled = useMemo(
    () => new Set((Object.keys(settings.categories) as CategoryId[]).filter((id) => settings.categories[id])),
    [settings.categories],
  );

  return (filter: DrawFilter): { card: Card | null; empty: string | null } => {
    const r = drawCard({
      cards: ALL_CARDS,
      enabled,
      adultAllowed: settings.adultConfirmed,
      adultCategories: ADULT,
      filter,
      history,
    });
    if (r.card) setHistory(r.history);
    return { card: r.card, empty: r.card ? null : EMPTY_MESSAGE[filter] };
  };
}
