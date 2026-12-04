import Ionicons from '@expo/vector-icons/Ionicons';
import { Href, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { MAX_OPTIONS, MIN_OPTIONS, newWheelId } from '@/games/wheel/presets';
import { useWheels } from '@/games/wheel/useWheels';
import { segmentColor, WheelSvg } from '@/games/wheel/WheelSvg';
import { useStore } from '@/settings/store';
import { colors } from '@/theme/colors';
import { Button } from '@/ui/Button';

export default function EditWheelScreen() {
  // ?id=  edits one of your wheels.  ?from=  starts a copy of a built-in wheel.  Neither = brand new.
  const params = useLocalSearchParams<{ id?: string; from?: string }>();
  const { find } = useWheels();
  const { saveWheel, deleteWheel } = useStore();
  const existing = params.id ? find(params.id) : undefined;
  const source = existing ?? (params.from ? find(params.from) : undefined);

  const [title, setTitle] = useState(
    existing ? existing.title : source ? `${source.title} (my copy)` : '',
  );
  const [options, setOptions] = useState<string[]>(source ? [...source.options] : ['', '']);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const filled = options.map((o) => o.trim()).filter(Boolean);
  const canSave = title.trim().length > 0 && filled.length >= MIN_OPTIONS;

  const setOption = (i: number, text: string) => setOptions((prev) => prev.map((o, j) => (j === i ? text : o)));
  const removeOption = (i: number) => setOptions((prev) => prev.filter((_, j) => j !== i));
  const addOption = () => setOptions((prev) => (prev.length < MAX_OPTIONS ? [...prev, ''] : prev));

  const save = () => {
    if (!canSave) return;
    const id = existing && !existing.builtIn ? existing.id : newWheelId();
    saveWheel({ id, title: title.trim(), category: 'mine', options: filled });
    router.dismissTo({ pathname: '/wheel/[id]', params: { id } });
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: existing ? 'Edit wheel' : 'New wheel' }} />

      <View style={styles.preview}>
        <WheelSvg options={filled.length >= 1 ? filled : ['?', '?']} size={140} showLabels={false} />
      </View>

      <Text style={styles.label}>Wheel name</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Who's buying snacks?"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        maxLength={40}
      />

      <Text style={styles.label}>
        Options ({filled.length}/{MAX_OPTIONS})
      </Text>
      {options.map((o, i) => (
        <View key={i} style={styles.optionRow}>
          <View style={[styles.swatch, { backgroundColor: segmentColor(i, options.length) }]} />
          <TextInput
            value={o}
            onChangeText={(t) => setOption(i, t)}
            placeholder={`Option ${i + 1}`}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.optionInput]}
            maxLength={30}
          />
          <Pressable
            onPress={() => removeOption(i)}
            disabled={options.length <= MIN_OPTIONS}
            accessibilityRole="button"
            accessibilityLabel={`Remove option ${i + 1}`}
            hitSlop={8}
            style={{ opacity: options.length <= MIN_OPTIONS ? 0.3 : 1 }}>
            <Ionicons name="close-circle" size={26} color={colors.textMuted} />
          </Pressable>
        </View>
      ))}

      <Button
        label="+ Add option"
        variant="ghost"
        onPress={addOption}
        disabled={options.length >= MAX_OPTIONS}
      />
      <Button label="Save wheel" onPress={save} disabled={!canSave} />
      {!canSave && (
        <Text style={styles.help}>Give it a name and at least {MIN_OPTIONS} options.</Text>
      )}

      {existing && !existing.builtIn && (
        <View style={styles.danger}>
          {confirmDelete ? (
            <>
              <Text style={styles.help}>Delete “{existing.title}”? This can’t be undone.</Text>
              <View style={styles.row}>
                <Button label="Keep it" variant="ghost" style={styles.flex} onPress={() => setConfirmDelete(false)} />
                <Button
                  label="Delete"
                  color={colors.danger}
                  style={styles.flex}
                  onPress={() => {
                    deleteWheel(existing.id);
                    // Back to the wheel list, whichever way this screen was reached.
                    router.dismissAll();
                    router.replace('/wheel' as Href);
                  }}
                />
              </View>
            </>
          ) : (
            <Button label="Delete this wheel" variant="ghost" onPress={() => setConfirmDelete(true)} />
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 48, gap: 10, maxWidth: 560, width: '100%', alignSelf: 'center' },
  preview: { alignItems: 'center', marginBottom: 6 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', marginTop: 10 },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  swatch: { width: 14, height: 14, borderRadius: 7 },
  optionInput: { flex: 1 },
  help: { color: colors.textMuted, fontSize: 14, textAlign: 'center' },
  danger: { marginTop: 24, gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
});
