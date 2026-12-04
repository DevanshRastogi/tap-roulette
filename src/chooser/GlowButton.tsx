import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { fonts } from '@/theme/type';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface Props {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** Two colours for a gradient fill; leave out for a frosted-glass button. */
  gradient?: [string, string];
  textColor?: string;
  /** Soft coloured glow under the button. */
  glow?: string;
  size?: 'lg' | 'md';
  style?: StyleProp<ViewStyle>;
}

let gradientIds = 0;

/** Pill button for the chooser's dark stage: gradient or glass, squeezes on press. */
export function GlowButton({ label, onPress, icon, gradient, textColor = '#FFFFFF', glow, size = 'lg', style }: Props) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  // Stable per instance: one id for this button's gradient.
  const [id] = useState(() => `gb${gradientIds++}`);
  const h = size === 'lg' ? 62 : 52;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={() => scale.set(withTiming(0.95, { duration: 90, easing: Easing.out(Easing.quad) }))}
      onPressOut={() => scale.set(withSpring(1, { damping: 10, stiffness: 260 }))}
      style={style}>
      <Animated.View
        style={[
          styles.base,
          { height: h, borderRadius: h / 2 },
          gradient ? null : styles.glass,
          glow ? { boxShadow: `0px 10px 32px ${glow}` } : null,
          anim,
        ]}>
        {gradient && (
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={gradient[0]} />
                <Stop offset="1" stopColor={gradient[1]} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" rx={h / 2} fill={`url(#${id})`} />
          </Svg>
        )}
        {/* Thin top highlight gives the pill a lit, glassy edge. */}
        <View pointerEvents="none" style={[styles.shine, { borderRadius: h / 2 }]} />
        {icon ? <Ionicons name={icon} size={size === 'lg' ? 22 : 18} color={textColor} accessible={false} /> : null}
        <Text style={[styles.label, { color: textColor, fontSize: size === 'lg' ? 18 : 16 }]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
    paddingHorizontal: 22,
  },
  glass: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  shine: {
    ...StyleSheet.absoluteFill,
    borderTopWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  label: { fontFamily: fonts.bodyBold, letterSpacing: 0.2 },
});
