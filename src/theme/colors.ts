/**
 * Tap Roulette look: "game night" neo-brutalism.
 * Warm paper ground, one ink colour for every outline and hard shadow,
 * flat saturated fills. No gradients, no glass, no violet.
 */
export const ink = '#1A1411';

export const colors = {
  bg: '#F3ECDD', // paper
  surface: '#FFFBF2', // card
  surfaceRaised: '#E9DFCB', // pressed / sunk areas
  border: ink,
  hairline: 'rgba(26,20,17,0.18)',
  text: ink,
  textMuted: '#5E544A', // 6.6:1 on paper
  accent: '#FF5A36', // tomato
  yellow: '#FFC93C',
  blue: '#3D6BFF',
  mint: '#3DDC97',
  pink: '#FF7EB6',
  danger: '#D62828',
  ink,
};

/** One colour per player. Flat, distinct, each outlined in ink so all read on paper. */
export const playerColors = [
  '#FF5A36', // tomato
  '#FFC93C', // sunflower
  '#3D6BFF', // cobalt
  '#3DDC97', // mint
  '#FF7EB6', // bubblegum
  '#FF9F1C', // tangerine
  '#4CC9F0', // sky
  '#B8F02F', // lime
  '#1FB5A6', // teal
  '#D98E5B', // caramel
];

/** Names shown when a colour is picked, so players know who it is. Same order as playerColors. */
export const playerColorNames = [
  'Tomato',
  'Sunflower',
  'Cobalt',
  'Mint',
  'Bubblegum',
  'Tangerine',
  'Sky',
  'Lime',
  'Teal',
  'Caramel',
];

export const teamColors = ['#FF5A36', '#3D6BFF', '#FFC93C', '#3DDC97'];
export const teamNames = ['Team Red', 'Team Blue', 'Team Gold', 'Team Mint'];

/** Ink or white text, whichever reads better on `hex`. */
export function textOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.45 ? ink : '#FFFFFF';
}

/** Hard offset shadow, the signature of the look. */
export function hardShadow(offset = 4): string {
  return `${offset}px ${offset}px 0px ${ink}`;
}

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const stroke = 2.5;
