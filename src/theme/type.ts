import type { TextStyle } from 'react-native';

import { colors } from './colors';

/**
 * Font faces. Each weight is its own family, so never combine these with fontWeight
 * (Android ignores the pair and the web fakes a bold).
 */
export const fonts = {
  display: 'LexendMega_800ExtraBold',
  displayBlack: 'LexendMega_900Black',
  body: 'PublicSans_400Regular',
  bodyMedium: 'PublicSans_600SemiBold',
  bodyBold: 'PublicSans_800ExtraBold',
};

/** Text styles shared by every screen. */
export const type = {
  /** Screen titles and big moments. Wide face, tight tracking. */
  display: { fontFamily: fonts.display, fontSize: 30, letterSpacing: -2, color: colors.text } satisfies TextStyle,
  /** Card titles. */
  title: { fontFamily: fonts.display, fontSize: 17, letterSpacing: -1, color: colors.text } satisfies TextStyle,
  /** Small uppercase labels: section headers, tags. */
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.text,
  } satisfies TextStyle,
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.text } satisfies TextStyle,
  bodyStrong: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text } satisfies TextStyle,
  muted: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.textMuted } satisfies TextStyle,
};
