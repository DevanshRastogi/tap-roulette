import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { STAGE } from './GlowBackdrop';

/** Blend two #rrggbb colours: t = 0 gives a, t = 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) =>
    Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t)
      .toString(16)
      .padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

/**
 * The winner's colour bursts out from their finger and fills the screen as a glow:
 * bright where the finger was, sinking into deep colour at the edges.
 */
export function WinnerFlood({
  x,
  y,
  color,
}: {
  x: number;
  y: number;
  color: string;
}) {
  const { width, height } = useWindowDimensions();
  // Big enough to cover the farthest corner from (x, y).
  const radius =
    Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 24;
  const size = radius * 2;
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.set(
      withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }),
    );
  }, [scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  // The glow is far bigger than the screen; it gets its own clipped layer so the
  // screen never becomes scrollable (focusing a button on web would scroll it).
  return (
    <View pointerEvents='none' style={styles.clip}>
      <Animated.View
        pointerEvents='none'
        style={[
          styles.flood,
          style,
          { left: x - radius, top: y - radius, width: size, height: size },
        ]}
      >
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id='flood' cx='50%' cy='50%' r='50%'>
              <Stop offset='0' stopColor={mix(color, '#FFFFFF', 0.25)} />
              <Stop offset='0.25' stopColor={color} />
              <Stop offset='0.7' stopColor={mix(color, STAGE, 0.55)} />
              <Stop offset='1' stopColor={mix(color, STAGE, 0.8)} />
            </RadialGradient>
          </Defs>
          <Circle cx={radius} cy={radius} r={radius} fill='url(#flood)' />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  flood: { position: 'absolute' },
});
