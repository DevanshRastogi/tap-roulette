import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, ink, stroke } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Raised } from '@/ui/Raised';
import { ScreenTitle } from '@/ui/ScreenTitle';

type IconName = ComponentProps<typeof Ionicons>['name'];

const GAMES: {
  href: '/games/arrow' | '/games/number' | '/games/coin' | '/games/dice';
  title: string;
  blurb: string;
  icon: IconName;
  color: string;
}[] = [
  {
    href: '/games/arrow',
    title: 'Spin the Arrow',
    blurb: 'Phone in the middle. Whoever it points at is up.',
    icon: 'navigate',
    color: colors.yellow,
  },
  {
    href: '/games/number',
    title: 'Random Number',
    blurb: 'Any range, as many as you need.',
    icon: 'keypad',
    color: colors.blue,
  },
  {
    href: '/games/coin',
    title: 'Coin Flip',
    blurb: 'Heads or tails, scored.',
    icon: 'disc',
    color: colors.pink,
  },
  {
    href: '/games/dice',
    title: 'Dice',
    blurb: 'Up to 6. Shake to roll.',
    icon: 'dice',
    color: colors.mint,
  },
];

export default function GamesScreen() {
  const [arrow, number, coin, dice] = GAMES;
  const tile = (g: (typeof GAMES)[number], wide: boolean) => (
    <Raised
      key={g.href}
      onPress={() => router.push(g.href)}
      accessibilityLabel={`${g.title}. ${g.blurb}`}
      color={g.color}
      radius={22}
      offset={5}
      style={wide ? styles.wide : styles.half}
      faceStyle={[styles.face, wide && styles.faceWide]}>
      <View style={[styles.badge, wide && styles.badgeWide]}>
        <Ionicons name={g.icon} size={wide ? 44 : 30} color={ink} accessible={false} />
      </View>
      <View style={wide ? styles.textWide : undefined}>
        <Text style={[styles.title, { color: g.color === colors.blue ? '#FFFFFF' : ink }]}>{g.title}</Text>
        <Text style={[styles.blurb, { color: g.color === colors.blue ? '#FFFFFF' : ink }]}>{g.blurb}</Text>
      </View>
    </Raised>
  );

  return (
    <View style={styles.root}>
      <ScreenTitle title="Games" subtitle="Four quick ways to let luck decide." kicker="Side games" kickerColor={colors.mint} />
      <ScrollView contentContainerStyle={styles.list}>
        {tile(arrow, true)}
        <View style={styles.grid}>{[number, coin].map((g) => tile(g, false))}</View>
        {tile(dice, true)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  list: { paddingHorizontal: 20, paddingBottom: 32, gap: 14, maxWidth: 640, width: '100%', alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  wide: { width: '100%' },
  half: { flexGrow: 1, flexBasis: '45%' },
  face: { padding: 16, gap: 14, minHeight: 168, justifyContent: 'space-between' },
  faceWide: { flexDirection: 'row', alignItems: 'center', minHeight: 140 },
  badge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: stroke,
    borderColor: ink,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeWide: { width: 84, height: 84, borderRadius: 42 },
  textWide: { flex: 1 },
  title: { ...type.title, fontSize: 16 },
  blurb: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 19, marginTop: 6 },
});
