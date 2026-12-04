import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { CATEGORY_BY_ID, Card } from '@/questions/categories';
import { useQuestionDraw } from '@/questions/useQuestionDraw';
import { colors, ink, stroke, textOn } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Button } from '@/ui/Button';
import { Raised } from '@/ui/Raised';

type Kind = 'truth' | 'dare';

interface Props {
  color: string;
  colorName: string;
  /** Where the winning finger was, so the light comes from there. */
  x: number;
  y: number;
  /** Fingers are still on the glass: show the name only, no buttons yet. */
  waiting: boolean;
  onNextRound: () => void;
}

/**
 * The payoff: the winner's colour fills the screen, its name lands big,
 * then Truth or Dare right there. No menus in between.
 */
export function WinnerReveal({ color, colorName, x, y, waiting, onNextRound }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const draw = useQuestionDraw();
  const [kind, setKind] = useState<Kind | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [empty, setEmpty] = useState<string | null>(null);
  const fg = textOn(color);

  const pick = (k: Kind) => {
    const r = draw(k);
    setKind(k);
    setCard(r.card);
    setEmpty(r.empty);
  };

  // Name slams in after the flood, buttons follow.
  const name = useSharedValue(0);
  const light = useSharedValue(0);
  useEffect(() => {
    name.set(withSequence(withTiming(0, { duration: 350 }), withSpring(1, { damping: 9, stiffness: 160 })));
    light.set(withSequence(withTiming(0, { duration: 200 }), withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })));
  }, [name, light]);
  const nameStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, name.get() * 1.5),
    transform: [{ scale: 0.4 + 0.6 * name.get() }],
  }));
  const lightStyle = useAnimatedStyle(() => ({ opacity: light.get() }));

  const showCard = kind !== null;

  return (
    <View
      style={StyleSheet.absoluteFill}
      // While fingers are down, let touches fall through to the chooser so it can track them lifting.
      pointerEvents={waiting ? 'none' : 'auto'}>
      {/* Spotlight from the winner's finger, edges sinking into shadow. */}
      <Animated.View style={[StyleSheet.absoluteFill, lightStyle]} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <RadialGradient id="spot" cx={x} cy={y} r={Math.hypot(width, height) * 0.8} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.45} />
              <Stop offset="0.35" stopColor="#FFFFFF" stopOpacity={0.08} />
              <Stop offset="1" stopColor="#000000" stopOpacity={0.4} />
            </RadialGradient>
          </Defs>
          <Rect width={width} height={height} fill="url(#spot)" />
        </Svg>
      </Animated.View>

      <View style={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <Animated.View style={[styles.head, !showCard && styles.headCentered, nameStyle]}>
          <View style={[styles.tag, { borderColor: fg }]}>
            <Text style={[styles.tagText, { color: fg }]}>{showCard ? 'Your card' : 'Picked'}</Text>
          </View>
          <Text style={[styles.name, { color: fg }, showCard && styles.nameSmall]} adjustsFontSizeToFit numberOfLines={1}>
            {colorName}
          </Text>
          {!showCard && <Text style={[styles.sub, { color: fg }]}>{waiting ? 'Let go, everyone…' : 'You’re up. Pick one.'}</Text>}
        </Animated.View>

        {showCard && (
          <Raised radius={24} offset={6} style={styles.cardBox} faceStyle={styles.card}>
            {card ? (
              <>
                <View style={styles.cardTop}>
                  <View style={[styles.kind, { backgroundColor: kind === 'dare' ? colors.accent : colors.yellow }]}>
                    <Text style={styles.kindText}>{kind === 'dare' ? 'Dare' : 'Truth'}</Text>
                  </View>
                  <Text style={styles.category}>{CATEGORY_BY_ID[card.category].label}</Text>
                </View>
                <Text style={styles.question}>{card.text}</Text>
              </>
            ) : (
              <Text style={styles.empty}>{empty}</Text>
            )}
          </Raised>
        )}

        {!waiting && (
          <View style={styles.actions}>
            <View style={styles.row}>
              <Button label="Truth" color={colors.yellow} style={styles.flex} onPress={() => pick('truth')} />
              <Button label="Dare" color={colors.accent} style={styles.flex} onPress={() => pick('dare')} />
            </View>
            {showCard ? (
              <Button label="Next round" icon="refresh" color={ink} onPress={onNextRound} />
            ) : (
              <Button label="Skip, next round" variant="ghost" onPress={onNextRound} />
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    gap: 20,
  },
  head: { alignItems: 'center', marginTop: 8 },
  headCentered: { flex: 1, justifyContent: 'center' },
  tag: { borderWidth: stroke, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  tagText: { ...type.label },
  name: { fontFamily: fonts.displayBlack, fontSize: 64, letterSpacing: -3, marginTop: 14, textAlign: 'center' },
  nameSmall: { fontSize: 34, letterSpacing: -2, marginTop: 10 },
  sub: { fontFamily: fonts.bodyBold, fontSize: 18, marginTop: 8 },
  cardBox: { width: '100%' },
  card: { padding: 20, gap: 14, minHeight: 200 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kind: { borderWidth: stroke, borderColor: ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3 },
  kindText: { fontFamily: fonts.bodyBold, fontSize: 14, color: ink },
  category: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.textMuted },
  question: { fontFamily: fonts.bodyBold, fontSize: 24, lineHeight: 31, color: ink },
  empty: { ...type.muted, fontSize: 17, textAlign: 'center' },
  actions: { gap: 12, width: '100%' },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
});
