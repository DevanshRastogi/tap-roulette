export type CategoryId =
  | 'icebreaker'
  | 'truth'
  | 'dare'
  | 'wyr'
  | 'mostLikely'
  | 'nhie'
  | 'deep'
  | 'spicy';

/** truth = the chosen player answers; dare = they do something; group = everyone plays. */
export type CardKind = 'truth' | 'dare' | 'group';

export interface Card {
  id: string;
  category: CategoryId;
  kind: CardKind;
  text: string;
}

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  emoji: string;
  /** Short instruction shown above the card. */
  howTo: string;
  /** Adults-only: hidden until confirmed in settings. */
  adult?: boolean;
  defaultOn: boolean;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'icebreaker', label: 'Icebreakers', emoji: '🧊', howTo: 'Answer this one', defaultOn: true },
  { id: 'truth', label: 'Truth', emoji: '🤫', howTo: 'Tell the truth…', defaultOn: true },
  { id: 'dare', label: 'Dare', emoji: '🔥', howTo: 'Do it, or face the group', defaultOn: true },
  { id: 'wyr', label: 'Would You Rather', emoji: '🤔', howTo: 'Pick one and defend it', defaultOn: true },
  {
    id: 'mostLikely',
    label: 'Most Likely To',
    emoji: '👉',
    howTo: 'Read it out. On three, everyone points!',
    defaultOn: true,
  },
  {
    id: 'nhie',
    label: 'Never Have I Ever',
    emoji: '✋',
    howTo: 'Read it out. Anyone who has… put a finger down!',
    defaultOn: true,
  },
  { id: 'deep', label: 'Deep Talk', emoji: '💭', howTo: 'Take your time with this one', defaultOn: true },
  {
    id: 'spicy',
    label: 'Spicy 18+',
    emoji: '🌶️',
    howTo: 'Adults only. You can always pass.',
    adult: true,
    defaultOn: false,
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  CategoryInfo
>;
