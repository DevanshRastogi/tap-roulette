import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { textOn } from '@/theme/colors';
import { fonts } from '@/theme/type';

export type CircleLook = 'normal' | 'highlight' | 'winner' | 'loser';

const SIZE = 132; // whole component, centred on the finger
const DISC = 76;
const RING_R = 56;
const RING_W = 6;
const CIRC = 2 * Math.PI * RING_R;

interface Props {
  x: number;
  y: number;
  color: string;
  look: CircleLook;
  /** 0..1 countdown ring progress; 0 hides the ring. */
  progress: number;
  label?: string;
}

export function FingerCircle({ x, y, color, look, progress, label }: Props) {
  const appear = useSharedValue(0);
  const pulse = useSharedValue(1);
  const emphasis = useSharedValue(1);

  useEffect(() => {
    appear.set(withSpring(1, { damping: 12, stiffness: 180 }));
    pulse.set(
      withRepeat(
        withSequence(
          withTiming(1.12, { duration: 650, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 650, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
      ),
    );
  }, [appear, pulse]);

  useEffect(() => {
    const target = look === 'winner' ? 1.35 : look === 'highlight' ? 1.2 : look === 'loser' ? 0.75 : 1;
    emphasis.set(withSpring(target, { damping: 10, stiffness: 220 }));
  }, [look, emphasis]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ scale: appear.get() * emphasis.get() }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.get() }],
  }));

  const dim = look === 'loser';

  return (
    <View
      pointerEvents="none"
      style={[styles.root, { left: x - SIZE / 2, top: y - SIZE / 2, opacity: dim ? 0.28 : 1 }]}>
      <Animated.View style={[styles.fill, bodyStyle]}>
        <Animated.View
          style={[
            styles.glow,
            glowStyle,
            // The winner gets a white halo so it stands out against its own colour flooding the screen.
            look === 'winner'
              ? { backgroundColor: 'transparent', borderWidth: 4, borderColor: '#FFFFFF', opacity: 1 }
              : {
                  backgroundColor: color,
                  opacity: look === 'highlight' ? 0.7 : 0.35,
                  boxShadow: `0px 0px 40px ${color}`,
                },
          ]}
        />
        {progress > 0 && (
          <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RING_R}
              stroke="#FFFFFF"
              strokeOpacity={0.2}
              strokeWidth={RING_W}
              fill="none"
            />
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RING_R}
              stroke="#FFFFFF"
              strokeWidth={RING_W}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${CIRC} ${CIRC}`}
              strokeDashoffset={CIRC * (1 - progress)}
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
            />
          </Svg>
        )}
        <View style={[styles.disc, { backgroundColor: color }]}>
          {label ? <Text style={[styles.label, { color: textOn(color) }]}>{label}</Text> : null}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', width: SIZE, height: SIZE },
  fill: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  glow: {
    position: 'absolute',
    width: SIZE - 16,
    height: SIZE - 16,
    borderRadius: SIZE,
  },
  disc: {
    width: DISC,
    height: DISC,
    borderRadius: DISC,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  label: { fontFamily: fonts.display, fontSize: 22 },
});
