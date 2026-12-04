import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

export const STAGE = '#100C0A';

/** Big soft colour blobs that drift slowly behind the chooser. */
const BLOBS = [
  { color: '#FF5A36', x: 0.15, y: 0.18, r: 0.75, dx: 0.12, dy: 0.08, ms: 9000 },
  { color: '#FF7EB6', x: 0.9, y: 0.35, r: 0.7, dx: -0.14, dy: 0.1, ms: 11000 },
  { color: '#3D6BFF', x: 0.2, y: 0.85, r: 0.8, dx: 0.1, dy: -0.12, ms: 13000 },
  { color: '#FFC93C', x: 0.85, y: 0.92, r: 0.55, dx: -0.1, dy: -0.08, ms: 10000 },
];

function Blob({ b, i, w, h, t }: { b: (typeof BLOBS)[number]; i: number; w: number; h: number; t: SharedValue<number> }) {
  const size = Math.max(w, h) * b.r;
  const style = useAnimatedStyle(() => {
    // Each blob runs its own figure-of-eight off the shared clock.
    const p = (t.get() * 60000) / b.ms;
    return {
      transform: [
        { translateX: Math.sin(p * 2 * Math.PI) * b.dx * w },
        { translateY: Math.sin(p * 4 * Math.PI + i) * b.dy * h },
        { scale: 1 + 0.12 * Math.sin(p * 2 * Math.PI + i) },
      ],
    };
  });
  return (
    <Animated.View
      style={[styles.blob, { width: size, height: size, left: b.x * w - size / 2, top: b.y * h - size / 2 }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={`g${i}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={b.color} stopOpacity={0.85} />
            <Stop offset="0.45" stopColor={b.color} stopOpacity={0.35} />
            <Stop offset="1" stopColor={b.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#g${i})`} />
      </Svg>
    </Animated.View>
  );
}

export function GlowBackdrop({ intensity = 1 }: { intensity?: number }) {
  const { width, height } = useWindowDimensions();
  const t = useSharedValue(0);
  useEffect(() => {
    // One minute of drift, repeated forever.
    t.set(withRepeat(withTiming(1, { duration: 60000, easing: Easing.linear }), -1, false));
  }, [t]);

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.base]}>
      <View style={[StyleSheet.absoluteFill, { opacity: intensity }]}>
        {BLOBS.map((b, i) => (
          <Blob key={i} b={b} i={i} w={width} h={height} t={t} />
        ))}
      </View>
      {/* Darken the edges so the middle, where fingers go, glows. */}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="vignette" cx="50%" cy="50%" r="75%">
            <Stop offset="0.4" stopColor={STAGE} stopOpacity={0} />
            <Stop offset="1" stopColor={STAGE} stopOpacity={0.85} />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#vignette)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: STAGE, overflow: 'hidden' },
  blob: { position: 'absolute' },
});
