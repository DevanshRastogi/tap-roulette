import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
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
    blurb: 'Put the phone in the middle of the group. Whoever it points at is up.',
    icon: 'navigate',
    color: '#FF4D6D',
  },
  {
    href: '/games/number',
    title: 'Random Number',
    blurb: 'Choose a range and how many numbers. Repeats optional.',
    icon: 'keypad',
    color: '#3A86FF',
  },
  {
    href: '/games/coin',
    title: 'Coin Flip',
    blurb: 'Heads or tails, with a running score.',
    icon: 'disc',
    color: '#FFB703',
  },
  {
    href: '/games/dice',
    title: 'Dice',
    blurb: 'Roll up to 6 dice. Shake your phone to roll.',
    icon: 'dice',
    color: '#06D6A0',
  },
];

export default function GamesScreen() {
  return (
    <View style={styles.root}>
      <ScreenTitle title="Games" subtitle="Quick ways to let luck decide." />
      <ScrollView contentContainerStyle={styles.list}>
        {GAMES.map((g) => (
          <Pressable
            key={g.href}
            accessibilityRole="button"
            onPress={() => router.push(g.href)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
            <View style={styles.text}>
              <Text style={styles.title}>{g.title}</Text>
              <Text style={styles.blurb}>{g.blurb}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: g.color }]}>
              <Ionicons name={g.icon} size={40} color="#0B0B12" />
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  list: { paddingHorizontal: 16, paddingBottom: 32, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
  text: { flex: 1 },
  title: { color: colors.text, fontSize: 20, fontWeight: '800' },
  blurb: { color: colors.textMuted, fontSize: 15, marginTop: 6, lineHeight: 21 },
  badge: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
});
