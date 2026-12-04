import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { haptic } from '@/chooser/haptics';
import { rollDice } from '@/games/gameMath';
import { Stepper } from '@/ui/controls';
import { useStore } from '@/settings/store';
import { colors, ink } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Button } from '@/ui/Button';

const ACCENT = colors.mint;
const DIE_FILLS = [colors.surface, colors.yellow, colors.pink, colors.mint, '#4CC9F0', '#FF9F1C'];
const ROLL_MS = 800;
const SHAKE_G = 1.8;

// Which of the 9 grid spots (0-8, row by row) have a pip, per face.
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Die({ value, size, fill }: { value: number; size: number; fill: string }) {
  const pip = size * 0.17;
  return (
    <View style={[styles.die, { backgroundColor: fill, width: size, height: size, borderRadius: size * 0.2, padding: size * 0.12 }]}>
      {Array.from({ length: 9 }, (_, i) => (
        <View key={i} style={styles.cell}>
          {PIPS[value].includes(i) && (
            <View style={{ width: pip, height: pip, borderRadius: pip / 2, backgroundColor: ink }} />
          )}
        </View>
      ))}
    </View>
  );
}

export default function DiceScreen() {
  const { settings } = useStore();
  const [count, setCount] = useState(2);
  const [values, setValues] = useState<number[]>([6, 6]);
  const [rolling, setRolling] = useState(false);
  const [rolled, setRolled] = useState(false);
  const wobble = useSharedValue(0);
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);
  const rollingRef = useRef(false);
  useEffect(() => () => timers.current.forEach(clearInterval), []);

  const tumble = useAnimatedStyle(() => ({ transform: [{ rotate: `${wobble.get()}deg` }] }));

  const roll = (n = count) => {
    if (rollingRef.current) return;
    rollingRef.current = true;
    setRolling(true);
    const final = rollDice(n);
    haptic.tap(settings.haptics);
    wobble.set(
      withSequence(
        withTiming(-14, { duration: 90 }),
        withTiming(14, { duration: 120 }),
        withTiming(-10, { duration: 120 }),
        withTiming(8, { duration: 120 }),
        withTiming(0, { duration: 200, easing: Easing.out(Easing.back(2)) }),
      ),
    );
    const flicker = setInterval(() => setValues(rollDice(n)), 70);
    const stop = setTimeout(() => {
      clearInterval(flicker);
      setValues(final);
      setRolling(false);
      setRolled(true);
      rollingRef.current = false;
      haptic.win(settings.haptics);
    }, ROLL_MS);
    timers.current.push(flicker, stop);
  };

  // Shake the phone to roll (phones only).
  const rollRef = useRef(roll);
  useEffect(() => {
    rollRef.current = roll;
  });
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let last = 0;
    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const g = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();
      if (g > SHAKE_G && now - last > 1200) {
        last = now;
        rollRef.current();
      }
    });
    return () => sub.remove();
  }, []);

  const changeCount = (n: number) => {
    setCount(n);
    setValues((v) => Array.from({ length: n }, (_, i) => v[i] ?? 6));
    setRolled(false);
  };

  const dieSize = count <= 2 ? 120 : count <= 4 ? 100 : 84;
  const total = values.reduce((a, b) => a + b, 0);

  return (
    <View style={styles.root}>
      <Pressable style={styles.stage} onPress={() => roll()} accessibilityRole="button" accessibilityLabel="Roll the dice">
        <Animated.View style={[styles.diceRow, tumble]}>
          {values.map((v, i) => (
            <Die key={i} value={v} size={dieSize} fill={DIE_FILLS[i % DIE_FILLS.length]} />
          ))}
        </Animated.View>
        <Text style={styles.total}>{rolled && !rolling ? (count > 1 ? `Total: ${total}` : `You rolled ${total}`) : ' '}</Text>
        <Text style={styles.hint}>
          {Platform.OS === 'web' ? 'Tap the dice to roll' : 'Tap the dice or shake your phone to roll'}
        </Text>
      </Pressable>
      <View style={styles.panel}>
        <Stepper label="Number of dice" value={count} min={1} max={6} onChange={changeCount} />
        <Button label={rolling ? 'Rolling…' : 'Roll'} color={ACCENT} disabled={rolling} onPress={() => roll()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 16 },
  diceRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16, maxWidth: 420 },
  die: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 3.5,
    borderColor: ink,
    boxShadow: `5px 5px 0px ${ink}`,
  },
  cell: { width: '33.33%', height: '33.33%', alignItems: 'center', justifyContent: 'center' },
  total: { ...type.display, fontSize: 30, lineHeight: 40 },
  hint: { fontFamily: fonts.bodyMedium, color: colors.textMuted, fontSize: 15 },
  panel: { padding: 20, gap: 12, maxWidth: 480, width: '100%', alignSelf: 'center' },
});
