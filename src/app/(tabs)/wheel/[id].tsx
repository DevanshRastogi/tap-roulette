import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Polygon } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { haptic } from '@/chooser/haptics';
import { wheelTarget } from '@/games/gameMath';
import { useWheels } from '@/games/wheel/useWheels';
import { segmentColor, WheelSvg } from '@/games/wheel/WheelSvg';
import { useStore } from '@/settings/store';
import { colors, ink, stroke, textOn } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Button } from '@/ui/Button';
import { Raised } from '@/ui/Raised';

const SPIN_MS = 4800;

export default function WheelSpinScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { find } = useWheels();
  const { settings } = useStore();
  const wheel = find(String(id));
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - 32, height * 0.5, 420);

  const rotation = useSharedValue(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const n = wheel?.options.length ?? 1;
  const hapticsOn = settings.haptics;
  const tick = () => haptic.tick(hapticsOn);

  // A light tick each time a new slice passes the pointer.
  useAnimatedReaction(
    () => Math.floor((((-rotation.get() % 360) + 360) % 360) / (360 / n)),
    (cur, prev) => {
      if (prev !== null && cur !== prev) scheduleOnRN(tick);
    },
    [n, hapticsOn],
  );

  const wheelStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get()}deg` }] }));

  if (!wheel) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: 'Wheel' }} />
        <Text style={styles.missingText}>This wheel isn’t available.</Text>
        <Button label="Back to wheels" onPress={() => router.back()} />
      </View>
    );
  }

  const spin = () => {
    if (spinning) return;
    const index = Math.floor(Math.random() * n);
    const target = wheelTarget(rotation.get(), index, n);
    setSpinning(true);
    setResult(null);
    haptic.tap(hapticsOn);
    rotation.set(withTiming(target, { duration: SPIN_MS, easing: Easing.out(Easing.cubic) }));
    timer.current = setTimeout(() => {
      setSpinning(false);
      setResult(index);
      haptic.win(hapticsOn);
    }, SPIN_MS);
  };

  const editLabel = wheel.builtIn ? 'Copy' : 'Edit';
  const openEditor = () =>
    router.push({
      pathname: '/wheel/edit',
      params: wheel.builtIn ? { from: wheel.id } : { id: wheel.id },
    });

  const resultColor = result !== null ? segmentColor(result, n) : colors.accent;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          title: wheel.title,
          headerRight: () => (
            <Pressable
              onPress={openEditor}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={wheel.builtIn ? 'Copy this wheel' : 'Edit this wheel'}
              style={({ pressed }) => [styles.headerBtn, pressed && { backgroundColor: colors.surfaceRaised }]}>
              <Text style={styles.headerBtnText}>{editLabel}</Text>
            </Pressable>
          ),
        }}
      />

      <View style={{ width: size, height: size + 18 }}>
        <Pressable onPress={spin} accessibilityRole="button" accessibilityLabel="Spin the wheel">
          <View style={[styles.wheelWrap, { width: size, height: size, marginTop: 18, borderRadius: size }]}>
            <Animated.View style={wheelStyle}>
              <WheelSvg options={wheel.options} size={size - 12} />
            </Animated.View>
            <View style={styles.hubWrap} pointerEvents="none">
              <View style={styles.hub}>
                <Text style={styles.hubText}>{spinning ? '…' : 'SPIN'}</Text>
              </View>
            </View>
          </View>
        </Pressable>
        {/* Fixed pointer at 12 o'clock */}
        <View style={styles.pointer} pointerEvents="none">
          <Svg width={36} height={40}>
            <Polygon points="4,3 32,3 18,36" fill={colors.accent} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
          </Svg>
        </View>
      </View>

      <Raised
        color={result !== null ? resultColor : colors.surface}
        radius={20}
        offset={5}
        style={styles.resultBox}
        faceStyle={styles.resultCard}>
        {result !== null ? (
          <>
            <Text style={[styles.resultLabel, { color: textOn(resultColor) }]}>The wheel says</Text>
            <Text style={[styles.resultText, { color: textOn(resultColor) }]}>{wheel.options[result]}</Text>
          </>
        ) : (
          <Text style={styles.resultLabel}>{spinning ? 'Spinning…' : 'Tap the wheel to spin it'}</Text>
        )}
      </Raised>

      <Button label={spinning ? 'Spinning…' : result !== null ? 'Spin again' : 'Spin'} onPress={spin} disabled={spinning} style={styles.spinBtn} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { alignItems: 'center', padding: 20, paddingBottom: 32, gap: 20 },
  wheelWrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: ink,
    backgroundColor: ink,
    boxShadow: `7px 7px 0px ${ink}`,
  },
  hubWrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  hub: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    borderWidth: 4,
    borderColor: ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubText: { fontFamily: fonts.display, color: ink, fontSize: 14, letterSpacing: -0.5 },
  pointer: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', zIndex: 2 },
  resultBox: { alignSelf: 'stretch', maxWidth: 480, width: '100%' },
  resultCard: { minHeight: 104, alignItems: 'center', justifyContent: 'center', padding: 16, gap: 6 },
  resultLabel: { ...type.label, color: colors.textMuted },
  resultText: { ...type.display, fontSize: 26, lineHeight: 34, textAlign: 'center' },
  spinBtn: { alignSelf: 'stretch', maxWidth: 480, width: '100%' },
  headerBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: stroke,
    borderColor: ink,
    marginRight: 4,
  },
  headerBtnText: { fontFamily: fonts.bodyBold, color: ink, fontSize: 15 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: colors.bg },
  missingText: { ...type.bodyStrong, fontSize: 18 },
});
