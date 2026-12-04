import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { haptic } from '@/chooser/haptics';
import { CoinSide, flipCoin } from '@/games/gameMath';
import { useStore } from '@/settings/store';
import { colors, ink, stroke } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Button } from '@/ui/Button';
import { Raised } from '@/ui/Raised';

const FLIP_MS = 1400;
const SIZE = 220;
const HEADS = { fill: colors.yellow, label: 'HEADS', mark: 'star' as const };
const TAILS = { fill: colors.mint, label: 'TAILS', mark: 'moon' as const };

function Face({ side }: { side: CoinSide }) {
  const f = side === 'heads' ? HEADS : TAILS;
  return (
    <View style={[styles.face, { backgroundColor: f.fill }]}>
      <View style={styles.innerRing}>
        <Ionicons name={f.mark} size={56} color={ink} accessible={false} />
        <Text style={styles.faceLabel}>{f.label}</Text>
      </View>
    </View>
  );
}

export default function CoinScreen() {
  const { settings } = useStore();
  const angle = useSharedValue(0);
  const lift = useSharedValue(0);
  const [flipping, setFlipping] = useState(false);
  const [history, setHistory] = useState<CoinSide[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Two stacked faces turning together; whichever faces the viewer is shown.
  const front = useAnimatedStyle(() => {
    const a = angle.get();
    return {
      opacity: Math.cos((a * Math.PI) / 180) >= 0 ? 1 : 0,
      transform: [{ translateY: lift.get() }, { perspective: 900 }, { rotateX: `${a}deg` }],
    };
  });
  const back = useAnimatedStyle(() => {
    const a = angle.get();
    return {
      opacity: Math.cos((a * Math.PI) / 180) < 0 ? 1 : 0,
      transform: [{ translateY: lift.get() }, { perspective: 900 }, { rotateX: `${a + 180}deg` }],
    };
  });

  const flip = () => {
    if (flipping) return;
    const side = flipCoin();
    const current = angle.get();
    const base = current - (((current % 360) + 360) % 360);
    const target = base + 360 * 6 + (side === 'tails' ? 180 : 0);
    setFlipping(true);
    haptic.tap(settings.haptics);
    angle.set(withTiming(target, { duration: FLIP_MS, easing: Easing.out(Easing.quad) }));
    lift.set(
      withSequence(
        withTiming(-120, { duration: FLIP_MS * 0.45, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: FLIP_MS * 0.55, easing: Easing.bounce }),
      ),
    );
    timer.current = setTimeout(() => {
      setFlipping(false);
      setHistory((h) => [side, ...h].slice(0, 50));
      haptic.win(settings.haptics);
    }, FLIP_MS);
  };

  const last = flipping ? null : history[0];
  const heads = history.filter((s) => s === 'heads').length;
  const tails = history.length - heads;

  return (
    <View style={styles.root}>
      <Pressable style={styles.stage} onPress={flip} accessibilityRole="button" accessibilityLabel="Flip the coin">
        <View style={styles.coin}>
          <Animated.View style={[styles.layer, front]}>
            <Face side="heads" />
          </Animated.View>
          <Animated.View style={[styles.layer, back]}>
            <Face side="tails" />
          </Animated.View>
        </View>
        <Text style={styles.result}>{last ? `${last === 'heads' ? 'Heads' : 'Tails'}!` : flipping ? '' : 'Tap to flip'}</Text>
      </Pressable>

      <View style={styles.panel}>
        <View style={styles.tally}>
          {(
            [
              ['Heads', heads, HEADS.fill],
              ['Tails', tails, TAILS.fill],
            ] as const
          ).map(([label, n, fill]) => (
            <Raised key={label} color={fill} radius={16} style={styles.flex} faceStyle={styles.score}>
              <Text style={styles.scoreLabel}>{label}</Text>
              <Text style={styles.scoreValue}>{n}</Text>
            </Raised>
          ))}
        </View>
        <View style={styles.dots}>
          {history.slice(0, 20).map((s, i) => (
            <View key={i} style={[styles.dot, { backgroundColor: s === 'heads' ? HEADS.fill : TAILS.fill }]} />
          ))}
        </View>
        <View style={styles.buttons}>
          <Button label="Reset" variant="ghost" onPress={() => setHistory([])} disabled={!history.length || flipping} />
          <Button label={flipping ? 'Flipping…' : 'Flip'} color={colors.accent} style={styles.flex} disabled={flipping} onPress={flip} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  coin: { width: SIZE, height: SIZE },
  layer: { position: 'absolute', top: 0, left: 0, width: SIZE, height: SIZE },
  face: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 5,
    borderColor: ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRing: {
    width: SIZE - 40,
    height: SIZE - 40,
    borderRadius: SIZE,
    borderWidth: stroke,
    borderColor: ink,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  faceLabel: { fontFamily: fonts.display, fontSize: 16, letterSpacing: 1, color: ink },
  result: { ...type.display, fontSize: 34, lineHeight: 44, minHeight: 44 },
  panel: { padding: 20, gap: 14, maxWidth: 480, width: '100%', alignSelf: 'center' },
  tally: { flexDirection: 'row', gap: 12 },
  score: { paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scoreLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: ink },
  scoreValue: { fontFamily: fonts.display, fontSize: 24, color: ink },
  dots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, minHeight: 14 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: ink },
  buttons: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
});
