import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/settings/store';
import { colors, textOn } from '@/theme/colors';
import { Button } from '@/ui/Button';

import { CATEGORIES, CATEGORY_BY_ID, Card, CategoryId } from './categories';
import { DrawFilter, drawCard } from './deck';
import { ALL_CARDS } from './questions';

const ADULT = new Set<CategoryId>(CATEGORIES.filter((c) => c.adult).map((c) => c.id));

const EMPTY_MESSAGE: Record<DrawFilter, string> = {
  truth: 'No truth-style categories are switched on. Turn some on in Settings.',
  dare: 'No dare categories are switched on. Turn on Dare (or Spicy) in Settings.',
  any: 'Every question category is switched off. Turn some on in Settings.',
};

interface Props {
  visible: boolean;
  accent: string;
  onClose: () => void;
}

export function QuestionCard({ visible, accent, onClose }: Props) {
  const { settings, history, setHistory } = useStore();
  const insets = useSafeAreaInsets();
  const [card, setCard] = useState<Card | null>(null);
  const [empty, setEmpty] = useState<string | null>(null);

  const enabled = useMemo(
    () => new Set((Object.keys(settings.categories) as CategoryId[]).filter((id) => settings.categories[id])),
    [settings.categories],
  );

  const draw = (filter: DrawFilter) => {
    const r = drawCard({
      cards: ALL_CARDS,
      enabled,
      adultAllowed: settings.adultConfirmed,
      adultCategories: ADULT,
      filter,
      history,
    });
    setCard(r.card);
    setEmpty(r.card ? null : EMPTY_MESSAGE[filter]);
    if (r.card) setHistory(r.history);
  };

  const close = () => {
    setCard(null);
    setEmpty(null);
    onClose();
  };

  const cat = card ? CATEGORY_BY_ID[card.category] : null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={[styles.backdrop, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.heading}>{card ? 'Your card' : 'Pick your fate'}</Text>
            <Pressable onPress={close} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
              <Text style={styles.close}>Done</Text>
            </Pressable>
          </View>

          <View style={[styles.card, { borderColor: accent }]}>
            {card && cat ? (
              <>
                <View style={[styles.chip, { backgroundColor: accent }]}>
                  <Text style={[styles.chipText, { color: textOn(accent) }]}>
                    {cat.emoji} {cat.label}
                  </Text>
                </View>
                <Text style={styles.howTo}>{cat.howTo}</Text>
                <Text style={styles.cardText}>{card.text}</Text>
              </>
            ) : (
              <Text style={styles.placeholder}>
                {empty ?? 'Choose Truth, Dare, or let the app surprise you.'}
              </Text>
            )}
          </View>

          <View style={styles.row}>
            <Button label="Truth" color={accent} style={styles.flex} onPress={() => draw('truth')} />
            <Button label="Dare" color={accent} style={styles.flex} onPress={() => draw('dare')} />
          </View>
          <Button
            label={card ? 'Skip · surprise me' : 'Surprise me'}
            variant="ghost"
            onPress={() => draw('any')}
          />
          <Text style={styles.footer}>Anyone can pass on any card. Keep it fun for everyone.</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: 20,
    gap: 12,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { color: colors.text, fontSize: 20, fontWeight: '800' },
  close: { color: colors.textMuted, fontSize: 16, fontWeight: '600' },
  card: {
    minHeight: 220,
    borderRadius: 22,
    borderWidth: 2,
    backgroundColor: colors.surfaceRaised,
    padding: 20,
    justifyContent: 'center',
    gap: 10,
  },
  chip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  chipText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  howTo: { color: colors.textMuted, fontSize: 14 },
  cardText: { color: colors.text, fontSize: 23, fontWeight: '700', lineHeight: 31 },
  placeholder: { color: colors.textMuted, fontSize: 17, textAlign: 'center', lineHeight: 24 },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  footer: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
});
