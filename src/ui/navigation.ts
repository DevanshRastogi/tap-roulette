import { Platform } from 'react-native';

import { colors, ink, stroke } from '@/theme/colors';
import { fonts } from '@/theme/type';

export const tabBarStyle = {
  backgroundColor: colors.bg,
  borderTopColor: ink,
  borderTopWidth: stroke,
  // Phones size the bar themselves (plus the home-indicator inset); the browser needs a little room.
  ...(Platform.OS === 'web' ? { height: 70, paddingBottom: 8, paddingTop: 6 } : { paddingTop: 6 }),
};

/** Header look for screens pushed inside a tab (wheel spin page, each mini-game). */
export const stackScreenOptions = {
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.text,
  headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: colors.bg },
};

/** Tab bar while the chooser's dark, glowing stage is showing. */
export const stageTabBarStyle = {
  ...tabBarStyle,
  backgroundColor: '#100C0A',
  borderTopColor: 'rgba(255,255,255,0.14)',
  borderTopWidth: 1,
};
