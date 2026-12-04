import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { haptic } from '@/chooser/haptics';
import { arrowTarget } from '@/games/gameMath';
import { QuestionCard } from '@/questions/QuestionCard';
import { useStore } from '@/settings/store';
import { colors, ink, stroke } from '@/theme/colors';
import { fonts } from '@/theme/type';
import { Button } from '@/ui/Button';

const SPIN_MS = 3600;
const ACCENT = colors.yellow;

function ArrowShape({ size }: { size: number }) {
  // Points straight up; drawn in a size x size box around the centre.
  const c = size / 2;
  const tip = size * 0.06;
  const tail = size * 0.86;
  const head = size * 0.3;
  const shaft = size * 0.045;
  const wing = size * 0.13;
  return (
    <Svg width={size} height={size}>
      <Path
        d={`M ${c} ${tip} L ${c + wing} ${head} L ${c + shaft} ${head} L ${c + shaft} ${tail}
            L ${c - shaft} ${tail} L ${c - shaft} ${head} L ${c - wing} ${head} Z`}
        fill={colors.accent}
        stroke={ink}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Circle cx={c} cy={c} r={size * 0.07} fill={colors.surface} stroke={ink} strokeWidth={4} />
    </Svg>
  );
}

export default function ArrowScreen() {
  const { settings } = useStore();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - 48, height * 0.55, 420);
  const angle = useSharedValue(0);
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'done'>('ready');
  const [questionOpen, setQuestionOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));

  const spin = () => {
    if (phase === 'spinning') return;
    setPhase('spinning');
    haptic.tap(settings.haptics);
    angle.set(withTiming(arrowTarget(angle.get()), { duration: SPIN_MS, easing: Easing.out(Easing.cubic) }));
    timer.current = setTimeout(() => {
      setPhase('done');
      haptic.win(settings.haptics);
    }, SPIN_MS);
  };

  return (
    <View style={styles.root}>
      <Pressable style={styles.stage} onPress={spin} accessibilityRole="button" accessibilityLabel="Spin the arrow">
        <View style={[styles.dial, { width: size, height: size, borderRadius: size, boxShadow: `6px 6px 0px ${ink}` }]}>
          <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
            {Array.from({ length: 24 }, (_, i) => {
              const a = (i * 15 * Math.PI) / 180;
              const r1 = size / 2 - 10;
              const r2 = r1 - (i % 2 === 0 ? 14 : 7);
              const c = size / 2;
              return (
                <Line
                  key={i}
                  x1={c + r1 * Math.sin(a)}
                  y1={c - r1 * Math.cos(a)}
                  x2={c + r2 * Math.sin(a)}
                  y2={c - r2 * Math.cos(a)}
                  stroke={ink}
                  strokeWidth={i % 2 === 0 ? 3 : 2}
                  strokeLinecap="round"
                />
              );
            })}
          </Svg>
          <Animated.View style={style}>
            <ArrowShape size={size} />
          </Animated.View>
        </View>
        <Text style={styles.caption}>
          {phase === 'ready'
            ? 'Put the phone in the middle of the group, then tap to spin.'
            : phase === 'spinning'
              ? 'Round and round it goes…'
              : 'Whoever it points at, you’re up!'}
        </Text>
      </Pressable>
      <View style={styles.actions}>
        {phase === 'done' && (
          <Button label="Give them a question" icon="chatbubble-ellipses" color={colors.accent} onPress={() => setQuestionOpen(true)} />
        )}
        <Button
          label={phase === 'done' ? 'Spin again' : 'Spin'}
          variant={phase === 'done' ? 'ghost' : 'solid'}
          color={colors.accent}
          disabled={phase === 'spinning'}
          onPress={spin}
        />
      </View>
      <QuestionCard visible={questionOpen} accent={colors.yellow} onClose={() => setQuestionOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, padding: 16 },
  dial: {
    backgroundColor: ACCENT,
    borderWidth: stroke + 1,
    borderColor: ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: { fontFamily: fonts.bodyMedium, color: colors.textMuted, fontSize: 16, textAlign: 'center', maxWidth: 320 },
  actions: { padding: 16, gap: 10, maxWidth: 480, width: '100%', alignSelf: 'center' },
});
