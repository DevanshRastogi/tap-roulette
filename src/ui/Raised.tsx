import type { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, ink, radius as radii, stroke } from '@/theme/colors';

interface Props {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  /** Fill of the face. */
  color?: string;
  /** How far the hard shadow sits from the face. */
  offset?: number;
  radius?: number;
  /** Outer box: margins, flex, width. */
  style?: StyleProp<ViewStyle>;
  /** Inside the face: padding, layout of the children. */
  faceStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'link' | 'switch' | 'radio' | 'tab';
  accessibilityState?: { selected?: boolean; checked?: boolean; disabled?: boolean };
  hitSlop?: number;
}

/**
 * An ink-outlined block sitting on a hard ink shadow. When pressed it sinks into
 * its shadow (a transform only, so nothing around it moves).
 */
export function Raised({
  children,
  onPress,
  disabled,
  color = colors.surface,
  offset = 4,
  radius = radii.md,
  style,
  faceStyle,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  hitSlop,
}: Props) {
  const sink = useSharedValue(0);
  const faceAnim = useAnimatedStyle(() => ({
    transform: [{ translateX: sink.get() * offset }, { translateY: sink.get() * offset }],
  }));

  const flat = disabled;
  const shadow = (
    <View
      pointerEvents="none"
      style={[styles.shadow, { left: offset, top: offset, borderRadius: radius, opacity: flat ? 0 : 1 }]}
    />
  );
  const face = (
    <Animated.View
      style={[
        styles.face,
        { backgroundColor: color, borderRadius: radius, opacity: flat ? 0.5 : 1 },
        faceStyle,
        faceAnim,
      ]}>
      {children}
    </Animated.View>
  );

  if (!onPress) {
    return (
      <View style={[{ paddingRight: offset, paddingBottom: offset }, style]}>
        {shadow}
        {face}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      onPressIn={() => sink.set(withTiming(1, { duration: 70, easing: Easing.out(Easing.quad) }))}
      onPressOut={() => sink.set(withTiming(0, { duration: 160, easing: Easing.out(Easing.back(2)) }))}
      style={[{ paddingRight: offset, paddingBottom: offset }, style]}>
      {shadow}
      {face}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', right: 0, bottom: 0, backgroundColor: ink },
  // flexGrow: when a grid row stretches the outer box, the face follows its shadow.
  face: { flexGrow: 1, borderWidth: stroke, borderColor: ink },
});
