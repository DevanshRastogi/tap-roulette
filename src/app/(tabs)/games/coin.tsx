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
import { colors } from '@/theme/colors';
import { Button } from '@/ui/Button';

const FLIP_MS = 1400;
const SIZE = 220;
const HEADS = { fill: '#FFC93C', rim: '#E09F1F', ink: '#5A3A00', label: 'HEADS', mark: '★' };
const TAILS = { fill: '#D9DDE8', rim: '#9AA1B5', ink: '#2B3040', label: 'TAILS', mark: '◆' };

function Face({ side }: { side: CoinSide }) {
  const f = side === 'heads' ? HEADS : TAILS;
  return (
    <View style={[styles.face, { backgroundColor: f.fill, borderColor: f.rim }]}>
      <View style={[styles.innerRing, { borderColor: f.rim }]}>
        <Text style={[styles.mark, { color: f.ink }]}>{f.mark}</Text>
        <Text style={[styles.faceLabel, { color: f.ink }]}>{f.label}</Text>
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
          <Text style={styles.tallyText}>Heads {heads}</Text>
          <Text style={styles.tallyDivider}>·</Text>
          <Text style={styles.tallyText}>Tails {tails}</Text>
        </View>
        <View style={styles.dots}>
          {history.slice(0, 20).map((s, i) => (
            <View key={i} style={[styles.dot, { backgroundColor: s === 'heads' ? HEADS.fill : TAILS.fill }]} />
          ))}
        </View>
        <View style={styles.buttons}>
          <Button label="Reset" variant="ghost" onPress={() => setHistory([])} disabled={!history.length || flipping} />
          <Button label={flipping ? 'Flipping…' : 'Flip'} color="#FFB703" style={styles.flex} disabled={flipping} onPress={flip} />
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
    borderWidth: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRing: {
    width: SIZE - 52,
    height: SIZE - 52,
    borderRadius: SIZE,
    borderWidth: 3,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: { fontSize: 60, lineHeight: 70 },
  faceLabel: { fontSize: 20, fontWeight: '900', letterSpacing: 4 },
  result: { color: colors.text, fontSize: 32, fontWeight: '900', minHeight: 40 },
  panel: { padding: 16, gap: 12, maxWidth: 480, width: '100%', alignSelf: 'center' },
  tally: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  tallyText: { color: colors.text, fontSize: 17, fontWeight: '700' },
  tallyDivider: { color: colors.textMuted, fontSize: 17 },
  dots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, minHeight: 12 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  buttons: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
});
