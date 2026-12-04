import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, ink, stroke } from '@/theme/colors';
import { fonts, type } from '@/theme/type';

/** Big page title used at the top of each tab, with a small coloured sticker above it. */
export function ScreenTitle({
  title,
  subtitle,
  kicker,
  kickerColor = colors.yellow,
}: {
  title: string;
  subtitle?: string;
  kicker?: string;
  kickerColor?: string;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 18 }]}>
      {kicker ? (
        <View style={[styles.kicker, { backgroundColor: kickerColor }]}>
          <Text style={styles.kickerText}>{kicker}</Text>
        </View>
      ) : null}
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingBottom: 16, maxWidth: 640, width: '100%', alignSelf: 'center' },
  kicker: {
    alignSelf: 'flex-start',
    borderWidth: stroke,
    borderColor: ink,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 10,
  },
  kickerText: { ...type.label, fontSize: 11 },
  title: { ...type.display, fontSize: 32, lineHeight: 40 },
  subtitle: { fontFamily: fonts.body, fontSize: 16, color: colors.textMuted, marginTop: 6 },
});
