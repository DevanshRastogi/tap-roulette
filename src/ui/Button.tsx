import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { colors, textOn } from '@/theme/colors';

interface Props {
  label: string;
  onPress: () => void;
  color?: string;
  variant?: 'solid' | 'ghost';
  style?: ViewStyle;
  disabled?: boolean;
}

export function Button({ label, onPress, color = colors.accent, variant = 'solid', style, disabled }: Props) {
  const solid = variant === 'solid';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        solid
          ? { backgroundColor: color }
          : { backgroundColor: 'transparent', borderColor: colors.border, borderWidth: 1.5 },
        { opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}>
      <Text style={[styles.label, { color: solid ? textOn(color) : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 17, fontWeight: '700' },
});
