import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

/** The winner's colour bursts out from their finger and fills the screen. */
export function WinnerFlood({ x, y, color }: { x: number; y: number; color: string }) {
  const { width, height } = useWindowDimensions();
  // Big enough to cover the farthest corner from (x, y).
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 24;
  const size = radius * 2;
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.set(withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.flood,
        style,
        {
          left: x - radius,
          top: y - radius,
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: color,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  flood: { position: 'absolute', opacity: 0.9 },
});
