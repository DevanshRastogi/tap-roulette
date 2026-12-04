import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { CATEGORY_BY_ID, Card } from '@/questions/categories';
import { useQuestionDraw } from '@/questions/useQuestionDraw';
import { fonts } from '@/theme/type';

import { STAGE } from './GlowBackdrop';
import { GlowButton } from './GlowButton';

type Kind = 'truth' | 'dare';

const TRUTH: [string, string] = ['#FFE066', '#FF9F1C'];
const DARE: [string, string] = ['#FF7EB6', '#FF3D2E'];
const INK = '#1A1411';

interface Props {
  color: string;
  colorName: string;
  /** Fingers are still on the glass: show the name only, no buttons yet. */
  waiting: boolean;
  onNextRound: () => void;
}

/**
 * The payoff: the winner's colour glows across the screen, its name lands big,
 * then Truth or Dare right there on frosted glass. No menus in between.
 */
export function WinnerReveal({ color, colorName, waiting, onNextRound }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const draw = useQuestionDraw();
  const [kind, setKind] = useState<Kind | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [empty, setEmpty] = useState<string | null>(null);

  // Name slams in after the flood; the controls rise once fingers lift; each new card pops.
  const name = useSharedValue(0);
  const controls = useSharedValue(0);
  const pop = useSharedValue(0);
  useEffect(() => {
    name.set(withSequence(withTiming(0, { duration: 300 }), withSpring(1, { damping: 9, stiffness: 160 })));
  }, [name]);
  useEffect(() => {
    if (!waiting) controls.set(withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) }));
  }, [waiting, controls]);

  const pick = (k: Kind) => {
    const r = draw(k);
    setKind(k);
    setCard(r.card);
    setEmpty(r.empty);
    pop.set(0);
    pop.set(withSpring(1, { damping: 12, stiffness: 190 }));
  };

  const nameStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, name.get() * 1.5),
    transform: [{ scale: 0.4 + 0.6 * name.get() }],
  }));
  const controlsStyle = useAnimatedStyle(() => ({
    opacity: controls.get(),
    transform: [{ translateY: (1 - controls.get()) * 40 }],
  }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.get() * 2),
    transform: [{ translateY: (1 - pop.get()) * 30 }, { scale: 0.92 + 0.08 * pop.get() }],
  }));

  const showCard = kind !== null;
  // Lexend Mega is wide: size the name so the longest colour ("Sunflower") still fits one line.
  const nameSize = Math.min(68, (Math.min(width, 520) - 48) / (colorName.length * 0.86));
  const kindColors = kind === 'dare' ? DARE : TRUTH;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={waiting ? 'none' : 'auto'}>
      {/* Sink the lower half into the stage so glass and text read on any colour. */}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={STAGE} stopOpacity={0.15} />
            <Stop offset="0.45" stopColor={STAGE} stopOpacity={0} />
            <Stop offset="1" stopColor={STAGE} stopOpacity={0.8} />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#fade)" />
      </Svg>

      <View style={[styles.content, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 24 }]}>
        <Animated.View style={[styles.head, !showCard && styles.headCentered, nameStyle]}>
          <View style={styles.tag}>
            <View style={[styles.tagDot, { backgroundColor: color, boxShadow: `0px 0px 10px ${color}` }]} />
            <Text style={styles.tagText}>{showCard ? 'On the spot' : 'Chosen'}</Text>
          </View>
          <Text
            style={[
              styles.name,
              showCard && styles.nameSmall,
              { fontSize: nameSize * (showCard ? 0.6 : 1), textShadowColor: 'rgba(0,0,0,0.35)' },
            ]}
            numberOfLines={1}>
            {colorName}
          </Text>
          {!showCard && <Text style={styles.sub}>{waiting ? 'Let go, everyone…' : 'Truth or dare?'}</Text>}
        </Animated.View>

        {showCard && (
          <Animated.View style={[styles.card, cardStyle]}>
            {card ? (
              <>
                <View style={styles.cardTop}>
                  <View style={styles.kindPill}>
                    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
                      <Defs>
                        <LinearGradient id="kind" x1="0" y1="0" x2="1" y2="1">
                          <Stop offset="0" stopColor={kindColors[0]} />
                          <Stop offset="1" stopColor={kindColors[1]} />
                        </LinearGradient>
                      </Defs>
                      <Rect width="100%" height="100%" rx={14} fill="url(#kind)" />
                    </Svg>
                    <Text style={[styles.kindText, { color: kind === 'dare' ? '#FFFFFF' : INK }]}>
                      {kind === 'dare' ? 'DARE' : 'TRUTH'}
                    </Text>
                  </View>
                  {CATEGORY_BY_ID[card.category].label.toLowerCase() !== kind && (
                    <Text style={styles.category}>{CATEGORY_BY_ID[card.category].label}</Text>
                  )}
                </View>
                <Text style={styles.question}>{card.text}</Text>
                <Text style={styles.howTo}>{CATEGORY_BY_ID[card.category].howTo}</Text>
              </>
            ) : (
              <Text style={styles.empty}>{empty}</Text>
            )}
          </Animated.View>
        )}

        <Animated.View style={[styles.actions, controlsStyle]} pointerEvents={waiting ? 'none' : 'box-none'}>
          <View style={styles.row}>
            <GlowButton
              label="Truth"
              icon="chatbubble-ellipses"
              gradient={TRUTH}
              textColor={INK}
              glow="rgba(255,170,40,0.55)"
              style={styles.flex}
              onPress={() => pick('truth')}
            />
            <GlowButton
              label="Dare"
              icon="flame"
              gradient={DARE}
              glow="rgba(255,70,90,0.55)"
              style={styles.flex}
              onPress={() => pick('dare')}
            />
          </View>
          {showCard ? (
            <GlowButton label="Next round" icon="refresh" size="md" onPress={onNextRound} />
          ) : (
            <Pressable accessibilityRole="button" onPress={onNextRound} hitSlop={8} style={styles.skip}>
              <Text style={styles.skipText}>Skip · next round</Text>
            </Pressable>
          )}
        </Animated.View>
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
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(16,12,10,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  tagDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: '#FFFFFF' },
  tagText: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 1.6, color: '#FFFFFF', textTransform: 'uppercase' },
  name: {
    fontFamily: fonts.displayBlack,
    fontSize: 68,
    letterSpacing: -3,
    marginTop: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 24,
  },
  nameSmall: { fontSize: 38, letterSpacing: -2, marginTop: 12 },
  sub: { fontFamily: fonts.bodyBold, fontSize: 19, marginTop: 10, color: 'rgba(255,255,255,0.92)' },
  card: {
    width: '100%',
    padding: 22,
    gap: 14,
    minHeight: 210,
    borderRadius: 30,
    backgroundColor: 'rgba(16,12,10,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    boxShadow: '0px 24px 60px rgba(0,0,0,0.45)',
    // Frosted glass where supported (web, newer native); a plain dark tint elsewhere.
    backdropFilter: 'blur(22px)',
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kindPill: { borderRadius: 14, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 5 },
  kindText: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 1.6 },
  category: { fontFamily: fonts.bodyMedium, fontSize: 14, color: 'rgba(255,255,255,0.6)' },
  question: { fontFamily: fonts.bodyBold, fontSize: 25, lineHeight: 33, color: '#FFFFFF' },
  howTo: { fontFamily: fonts.bodyMedium, fontSize: 14, color: 'rgba(255,255,255,0.55)', marginTop: 'auto' },
  empty: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 24, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  actions: { gap: 14, width: '100%' },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
  skip: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 16 },
  skipText: { fontFamily: fonts.bodyBold, fontSize: 15, color: 'rgba(255,255,255,0.7)' },
});
