export const colors = {
  bg: '#0B0B12',
  surface: '#171724',
  surfaceRaised: '#22223A',
  border: '#2E2E48',
  text: '#F5F5FA',
  textMuted: '#A3A3BD',
  accent: '#FF4D6D',
  danger: '#FF5C5C',
};

/** One colour per player. Bright, distinct, readable on the dark background. */
export const playerColors = [
  '#FF4D6D', // pink-red
  '#FFB703', // amber
  '#3A86FF', // blue
  '#06D6A0', // mint
  '#B5179E', // magenta
  '#FB5607', // orange
  '#8338EC', // violet
  '#00B4D8', // cyan
  '#C6F432', // lime
  '#FF85A1', // rose
];

export const teamColors = ['#FF4D6D', '#3A86FF', '#FFB703', '#06D6A0'];
export const teamNames = ['Team Red', 'Team Blue', 'Team Gold', 'Team Mint'];

/** Black or white text, whichever reads better on `hex`. */
export function textOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#0B0B12' : '#FFFFFF';
}
