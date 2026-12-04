import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { WHEEL_CATEGORIES, WheelCategory } from '@/games/wheel/presets';
import { useWheels } from '@/games/wheel/useWheels';
import { WheelSvg } from '@/games/wheel/WheelSvg';
import { useStore } from '@/settings/store';
import { colors, ink, stroke } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Chip } from '@/ui/Chip';
import { Raised } from '@/ui/Raised';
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
      <ScreenTitle title="Wheels" subtitle="Pick a wheel, or make your own." kicker="Spin to decide" />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {chips.map((c) => (
            <Chip key={c.id} label={c.label} selected={c.id === filter} onPress={() => setFilter(c.id)} />
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        <Raised
          onPress={() => router.push({ pathname: '/wheel/edit', params: {} })}
          accessibilityLabel="Create your own wheel"
          color={colors.yellow}
          radius={20}
          offset={5}
          faceStyle={styles.create}>
          <View style={styles.plus}>
            <Ionicons name="add" size={26} color={ink} accessible={false} />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Make your own</Text>
            <Text style={styles.createMeta}>Names, chores, restaurants. Up to 24 slices.</Text>
          </View>
        </Raised>

        {shown.map((w) => (
          <Raised
            key={w.id}
            onPress={() => router.push({ pathname: '/wheel/[id]', params: { id: w.id } })}
            accessibilityLabel={`${w.title}, ${w.options.length} options`}
            radius={20}
            faceStyle={styles.card}>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{w.title}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.cardMeta}>{w.options.length} options</Text>
                {!w.builtIn && (
                  <View style={styles.yours}>
                    <Text style={styles.yoursText}>Yours</Text>
                  </View>
                )}
              </View>
            </View>
            <WheelSvg options={w.options} size={76} showLabels={false} />
          </Raised>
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
  chips: { paddingHorizontal: 20, gap: 8, paddingBottom: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 32, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  create: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, minHeight: 96 },
  plus: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: stroke,
    borderColor: ink,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createMeta: { fontFamily: fonts.bodyMedium, color: ink, fontSize: 14, marginTop: 4 },
  card: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingLeft: 16, paddingRight: 12, gap: 12 },
  cardText: { flex: 1 },
  cardTitle: { ...type.title, fontSize: 15, lineHeight: 21 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  cardMeta: { fontFamily: fonts.bodyMedium, color: colors.textMuted, fontSize: 14 },
  yours: { backgroundColor: colors.mint, borderWidth: 2, borderColor: ink, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1 },
  yoursText: { fontFamily: fonts.bodyBold, fontSize: 12, color: ink },
  footnote: { fontFamily: fonts.body, color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 8 },
});
