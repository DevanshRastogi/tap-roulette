import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { haptic } from '@/chooser/haptics';
import { generateNumbers } from '@/games/gameMath';
import { useStore } from '@/settings/store';
import { colors } from '@/theme/colors';
import { Button } from '@/ui/Button';

const ACCENT = '#3A86FF';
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
      <View style={[styles.display, single && styles.displaySingle]}>
        {numbers.length === 0 ? (
          <Text style={styles.placeholder}>{error ?? '?'}</Text>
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
      </View>
      {error && numbers.length > 0 ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.row}>
        <NumField label="From" value={min} onChange={setMin} />
        <NumField label="To" value={max} onChange={setMax} />
        <NumField label="How many" value={count} onChange={setCount} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>No repeats</Text>
        <Switch value={unique} onValueChange={setUnique} />
      </View>

      <Button label={rolling ? 'Rolling…' : 'Generate'} color={ACCENT} disabled={rolling} onPress={generate} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  display: {
    minHeight: 200,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  displaySingle: { minHeight: 240 },
  placeholder: { color: colors.textMuted, fontSize: 18, textAlign: 'center' },
  big: { color: colors.text, fontSize: 110, fontWeight: '900', fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: { backgroundColor: ACCENT, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8, minWidth: 56 },
  chipText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', textAlign: 'center', fontVariant: ['tabular-nums'] },
  error: { color: colors.danger, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  field: { flex: 1, gap: 6 },
  fieldLabel: { color: colors.textMuted, fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabel: { color: colors.text, fontSize: 16 },
});
