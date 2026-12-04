import { Platform } from 'react-native';

import { colors } from '@/theme/colors';

export const tabBarStyle = {
  backgroundColor: colors.surface,
  borderTopColor: colors.border,
  borderTopWidth: 1,
  // Phones size the bar themselves (plus the home-indicator inset); the browser needs a little room.
  ...(Platform.OS === 'web' ? { height: 62, paddingBottom: 6, paddingTop: 4 } : {}),
};

/** Header look for screens pushed inside a tab (wheel spin page, each mini-game). */
export const stackScreenOptions = {
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '800' as const },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: colors.bg },
};
