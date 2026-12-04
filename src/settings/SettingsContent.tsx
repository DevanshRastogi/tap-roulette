import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { JoinMode, PickType } from '@/chooser/chooserMachine';
import { CATEGORIES, CategoryId } from '@/questions/categories';
import { colors } from '@/theme/colors';
import { Button } from '@/ui/Button';

import { useStore } from './store';

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segment}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.segmentItem, active && styles.segmentActive]}>
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable
          accessibilityLabel={`Fewer ${label}`}
          onPress={() => onChange(Math.max(min, value - 1))}
          style={styles.stepBtn}>
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>{value}</Text>
        <Pressable
          accessibilityLabel={`More ${label}`}
          onPress={() => onChange(Math.min(max, value + 1))}
          style={styles.stepBtn}>
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function SettingsContent() {
  const { settings, update, setHistory } = useStore();
  const insets = useSafeAreaInsets();
  const [askAdult, setAskAdult] = useState(false);
  const [historyCleared, setHistoryCleared] = useState(false);

  const setCategory = (id: CategoryId, on: boolean) => {
    const adult = CATEGORIES.find((c) => c.id === id)?.adult;
    if (adult && on && !settings.adultConfirmed) {
      setAskAdult(true);
      return;
    }
    update({
      categories: { ...settings.categories, [id]: on },
      // Switching the adult category off asks again next time.
      ...(adult && !on ? { adultConfirmed: false } : {}),
    });
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.sheet, { paddingTop: insets.top }]}>
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.group}>Finger chooser</Text>
            <Text style={styles.section}>How players join</Text>
            <Segmented<JoinMode>
              value={settings.mode}
              onChange={(mode) => update({ mode })}
              options={[
                { value: 'hold', label: 'Hold fingers' },
                { value: 'tap', label: 'Tap to add' },
              ]}
            />
            <Text style={styles.help}>
              {settings.mode === 'hold'
                ? 'Everyone keeps a finger on the screen. It picks after 3 seconds of stillness.'
                : 'Tap once per player, then press Pick. Best with a mouse or when passing the phone around.'}
            </Text>

            <Text style={styles.section}>What to pick</Text>
            <Segmented<PickType>
              value={settings.pickType}
              onChange={(pickType) => update({ pickType })}
              options={[
                { value: 'single', label: 'One' },
                { value: 'multiple', label: 'Several' },
                { value: 'ranked', label: 'Order' },
                { value: 'teams', label: 'Teams' },
              ]}
            />
            {settings.pickType === 'multiple' && (
              <Stepper label="Winners" value={settings.winners} min={2} max={5} onChange={(winners) => update({ winners })} />
            )}
            {settings.pickType === 'teams' && (
              <Stepper label="Teams" value={settings.teams} min={2} max={4} onChange={(teams) => update({ teams })} />
            )}

            {Platform.OS !== 'web' && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Vibration (all games)</Text>
                <Switch value={settings.haptics} onValueChange={(haptics) => update({ haptics })} />
              </View>
            )}

            <Text style={styles.section}>Question categories</Text>
            {CATEGORIES.map((c) => (
              <View key={c.id} style={styles.row}>
                <Text style={styles.rowLabel}>
                  {c.emoji}  {c.label}
                </Text>
                <Switch
                  value={settings.categories[c.id] && (!c.adult || settings.adultConfirmed)}
                  onValueChange={(on) => setCategory(c.id, on)}
                />
              </View>
            ))}

            {askAdult && (
              <View style={styles.confirm}>
                <Text style={styles.confirmTitle}>Adults only</Text>
                <Text style={styles.help}>
                  Spicy cards and wheels are flirty and a bit embarrassing (never explicit). Only switch this on if
                  everyone playing is 18 or older.
                </Text>
                <View style={styles.confirmButtons}>
                  <Button label="Cancel" variant="ghost" style={styles.flex} onPress={() => setAskAdult(false)} />
                  <Button
                    label="Everyone is 18+"
                    style={styles.flex}
                    onPress={() => {
                      update({ adultConfirmed: true, categories: { ...settings.categories, spicy: true } });
                      setAskAdult(false);
                    }}
                  />
                </View>
              </View>
            )}

            <Button
              label={historyCleared ? 'Question history cleared' : 'Reset question history'}
              variant="ghost"
              style={{ marginTop: 20 }}
              disabled={historyCleared}
              onPress={() => {
                setHistory({});
                setHistoryCleared(true);
              }}
            />
            <Text style={styles.help}>Cards don’t repeat until you’ve seen them all. This starts fresh.</Text>

            <Text style={styles.group}>Adults only</Text>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>🌶️  Everyone playing is 18+</Text>
              <Switch
                value={settings.adultConfirmed}
                onValueChange={(on) =>
                  on
                    ? setAskAdult(true)
                    : update({ adultConfirmed: false, categories: { ...settings.categories, spicy: false } })
                }
              />
            </View>
            <Text style={styles.help}>Unlocks the Spicy 18+ question cards and Spicy wheels.</Text>
          </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center' },
  sheet: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
  },
  group: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 28,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  done: { color: colors.accent, fontSize: 17, fontWeight: '700' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  section: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 10,
  },
  help: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 8 },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segmentItem: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  segmentActive: { backgroundColor: colors.surfaceRaised },
  segmentText: { color: colors.textMuted, fontWeight: '600', fontSize: 15 },
  segmentTextActive: { color: colors.text },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLabel: { color: colors.text, fontSize: 16, flexShrink: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { color: colors.text, fontSize: 22, fontWeight: '700' },
  stepValue: { color: colors.text, fontSize: 18, fontWeight: '700', minWidth: 20, textAlign: 'center' },
  confirm: {
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceRaised,
  },
  confirmTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  confirmButtons: { flexDirection: 'row', gap: 10, marginTop: 14 },
  flex: { flex: 1 },
});
