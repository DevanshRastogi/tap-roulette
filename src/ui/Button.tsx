import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

import { colors, radius, textOn } from '@/theme/colors';
import { fonts } from '@/theme/type';

import { Raised } from './Raised';

interface Props {
  label: string;
  onPress: () => void;
  color?: string;
  /** solid: filled with `color`. ghost: paper face, for the quieter action. */
  variant?: 'solid' | 'ghost';
  icon?: ComponentProps<typeof Ionicons>['name'];
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  color = colors.accent,
  variant = 'solid',
  icon,
  style,
  disabled,
  accessibilityLabel,
}: Props) {
  const fill = variant === 'solid' ? color : colors.surface;
  const fg = textOn(fill);
  return (
    <Raised
      onPress={onPress}
      disabled={disabled}
      color={fill}
      radius={radius.md}
      offset={variant === 'solid' ? 4 : 3}
      style={style}
      accessibilityLabel={accessibilityLabel ?? label}
      faceStyle={styles.face}>
      {icon ? <Ionicons name={icon} size={20} color={fg} accessible={false} /> : null}
      <Text style={[styles.label, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
    </Raised>
  );
}

const styles = StyleSheet.create({
  face: {
    minHeight: 54,
    paddingHorizontal: 20,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: fonts.bodyBold, fontSize: 17 },
});
