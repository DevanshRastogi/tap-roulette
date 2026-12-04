import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { WHEEL_CATEGORIES, WheelCategory } from '@/games/wheel/presets';
import { useWheels } from '@/games/wheel/useWheels';
import { WheelSvg } from '@/games/wheel/WheelSvg';
import { useStore } from '@/settings/store';
import { colors } from '@/theme/colors';
import { ScreenTitle } from '@/ui/ScreenTitle';

type Filter = WheelCategory | 'all';

export default function WheelListScreen() {
  const { wheels } = useWheels();
  const { settings, customWheels } = useStore();
  const [filter, setFilter] = useState<Filter>('all');

  const chips: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    ...WHEEL_CATEGORIES.filter(
      (c) => (!c.adult || settings.adultConfirmed) && (c.id !== 'mine' || customWheels.length > 0),
    ),
  ];
  const shown = filter === 'all' ? wheels : wheels.filter((w) => w.category === filter);

  return (
    <View style={styles.root}>
      <ScreenTitle title="Spin the Wheel" subtitle="Pick a wheel, or make your own." />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {chips.map((c) => {
            const active = c.id === filter;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(c.id)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/wheel/edit', params: {} })}
          style={({ pressed }) => [styles.create, pressed && styles.pressed]}>
          <Ionicons name="add-circle" size={28} color={colors.accent} />
          <Text style={styles.createText}>Create your own wheel</Text>
        </Pressable>

        {shown.map((w) => (
          <Pressable
            key={w.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/wheel/[id]', params: { id: w.id } })}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{w.title}</Text>
              <Text style={styles.cardMeta}>
                {w.options.length} options{w.builtIn ? '' : ' · yours'}
              </Text>
            </View>
            <WheelSvg options={w.options} size={84} showLabels={false} />
          </Pressable>
        ))}
        {!settings.adultConfirmed && (
          <Text style={styles.footnote}>
            Spicy 18+ wheels unlock in Settings once everyone playing confirms they’re 18+.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  chips: { paddingHorizontal: 16, gap: 8, paddingBottom: 12 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.textMuted, fontWeight: '700' },
  chipTextActive: { color: '#FFFFFF' },
  list: { paddingHorizontal: 16, paddingBottom: 32, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  create: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  createText: { color: colors.text, fontSize: 17, fontWeight: '700' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    gap: 12,
  },
  pressed: { opacity: 0.7 },
  cardText: { flex: 1 },
  cardTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  cardMeta: { color: colors.textMuted, fontSize: 14, marginTop: 4 },
  footnote: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 8 },
});
