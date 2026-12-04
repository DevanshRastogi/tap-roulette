import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { haptic } from '@/chooser/haptics';
import { generateNumbers } from '@/games/gameMath';
import { useStore } from '@/settings/store';
import { colors, ink, stroke } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Toggle } from '@/ui/controls';
import { Raised } from '@/ui/Raised';
import { Button } from '@/ui/Button';

const ACCENT = colors.accent;
const ROLL_MS = 700;

function NumField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={(t) => onChange(t.replace(/[^0-9-]/g, ''))}
        keyboardType="numbers-and-punctuation"
        inputMode="numeric"
        style={styles.input}
        accessibilityLabel={label}
        maxLength={9}
        selectTextOnFocus
      />
    </View>
  );
}

export default function NumberScreen() {
  const { settings } = useStore();
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [count, setCount] = useState('1');
  const [unique, setUnique] = useState(true);
  const [numbers, setNumbers] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);
  useEffect(() => () => timers.current.forEach(clearInterval), []);

  const generate = () => {
    const req = { min: parseInt(min, 10), max: parseInt(max, 10), count: parseInt(count, 10), unique };
    const result = generateNumbers(req);
    if (!result.ok) {
      setError(result.error);
      setNumbers([]);
      return;
    }
    setError(null);
    setRolling(true);
    // Flicker random numbers briefly before revealing the real result.
    const lo = Math.min(req.min, req.max);
    const hi = Math.max(req.min, req.max);
    const flicker = setInterval(() => {
      setNumbers(result.numbers.map(() => lo + Math.floor(Math.random() * (hi - lo + 1))));
      haptic.tick(settings.haptics);
    }, 60);
    const stop = setTimeout(() => {
      clearInterval(flicker);
      setNumbers(result.numbers);
      setRolling(false);
      haptic.win(settings.haptics);
    }, ROLL_MS);
    timers.current.push(flicker, stop);
  };

  const single = numbers.length === 1;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Raised color={colors.blue} radius={24} offset={6} faceStyle={[styles.display, single && styles.displaySingle]}>
        {numbers.length === 0 ? (
          <Text style={error ? styles.placeholderError : styles.placeholder}>{error ?? '?'}</Text>
        ) : single ? (
          <Text style={styles.big} adjustsFontSizeToFit numberOfLines={1}>
            {numbers[0]}
          </Text>
        ) : (
          <View style={styles.chips}>
            {numbers.map((n, i) => (
              <View key={i} style={styles.chip}>
                <Text style={styles.chipText}>{n}</Text>
              </View>
            ))}
          </View>
        )}
      </Raised>
      {error && numbers.length > 0 ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.row}>
        <NumField label="From" value={min} onChange={setMin} />
        <NumField label="To" value={max} onChange={setMax} />
        <NumField label="How many" value={count} onChange={setCount} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>No repeats</Text>
        <Toggle label="No repeats" value={unique} onChange={setUnique} />
      </View>

      <Button label={rolling ? 'Rolling…' : 'Generate'} color={ACCENT} disabled={rolling} onPress={generate} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, gap: 18, maxWidth: 560, width: '100%', alignSelf: 'center' },
  display: { minHeight: 200, alignItems: 'center', justifyContent: 'center', padding: 16 },
  displaySingle: { minHeight: 240 },
  placeholder: { fontFamily: fonts.display, color: '#FFFFFF', fontSize: 64, textAlign: 'center' },
  placeholderError: { fontFamily: fonts.bodyBold, color: '#FFFFFF', fontSize: 18, textAlign: 'center' },
  big: { fontFamily: fonts.displayBlack, color: '#FFFFFF', fontSize: 104, letterSpacing: -4, fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: stroke,
    borderColor: ink,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 56,
  },
  chipText: { fontFamily: fonts.display, color: ink, fontSize: 20, textAlign: 'center', fontVariant: ['tabular-nums'] },
  error: { fontFamily: fonts.bodyBold, color: colors.danger, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  field: { flex: 1, gap: 6 },
  fieldLabel: { ...type.label, fontSize: 11 },
  input: {
    backgroundColor: colors.surface,
    color: ink,
    borderRadius: 14,
    borderWidth: stroke,
    borderColor: ink,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 20,
    fontFamily: fonts.bodyBold,
    textAlign: 'center',
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 },
  switchLabel: { fontFamily: fonts.bodyMedium, color: colors.text, fontSize: 16 },
});
