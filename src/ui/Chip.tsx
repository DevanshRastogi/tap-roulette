import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, ink, stroke } from '@/theme/colors';
import { fonts } from '@/theme/type';

/** Filter chip. Selected chips flip to solid ink. */
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && !selected && styles.pressed,
      ]}>
      <Text style={[styles.text, selected && styles.selectedText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: stroke,
    borderColor: ink,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: ink },
  pressed: { backgroundColor: colors.surfaceRaised },
  text: { fontFamily: fonts.bodyBold, fontSize: 15, color: ink },
  selectedText: { color: colors.bg },
});
