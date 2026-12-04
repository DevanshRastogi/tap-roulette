import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/settings/store';
import { colors, ink, stroke, textOn } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Button } from '@/ui/Button';
import { Raised } from '@/ui/Raised';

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
        <Raised offset={6} radius={28} style={styles.sheetBox} faceStyle={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.heading}>{card ? 'Your card' : 'Pick your fate'}</Text>
            <Pressable onPress={close} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
              <View style={styles.closeBtn}>
                <Text style={styles.close}>Done</Text>
              </View>
            </Pressable>
          </View>

          <View style={[styles.card, { backgroundColor: card ? accent : colors.surfaceRaised, justifyContent: card ? 'space-between' : 'center' }]}>
            {card && cat ? (
              <>
                <View style={styles.chip}>
                  <Text style={styles.chipText}>{cat.label}</Text>
                </View>
                <Text style={[styles.cardText, { color: textOn(accent) }]}>{card.text}</Text>
                <Text style={[styles.howTo, { color: textOn(accent) }]}>{cat.howTo}</Text>
              </>
            ) : (
              <Text style={styles.placeholder}>
                {empty ?? 'Choose Truth, Dare, or let the app surprise you.'}
              </Text>
            )}
          </View>

          <View style={styles.row}>
            <Button label="Truth" color={colors.yellow} style={styles.flex} onPress={() => draw('truth')} />
            <Button label="Dare" color={colors.accent} style={styles.flex} onPress={() => draw('dare')} />
          </View>
          <Button
            label={card ? 'Skip · surprise me' : 'Surprise me'}
            variant="ghost"
            onPress={() => draw('any')}
          />
          <Text style={styles.footer}>Anyone can pass on any card. Keep it fun for everyone.</Text>
        </Raised>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26,20,17,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  sheetBox: { width: '100%', maxWidth: 480 },
  sheet: { padding: 20, gap: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { ...type.display, fontSize: 20 },
  closeBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: stroke,
    borderColor: ink,
  },
  close: { fontFamily: fonts.bodyBold, color: ink, fontSize: 15 },
  card: {
    minHeight: 230,
    borderRadius: 20,
    borderWidth: stroke,
    borderColor: ink,
    padding: 20,
    justifyContent: 'space-between',
    gap: 14,
  },
  chip: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: ink,
  },
  chipText: { fontFamily: fonts.bodyBold, color: colors.bg, fontSize: 13 },
  howTo: { fontFamily: fonts.bodyMedium, fontSize: 14, opacity: 0.85 },
  cardText: { fontFamily: fonts.bodyBold, fontSize: 24, lineHeight: 31 },
  placeholder: { ...type.muted, fontSize: 17, textAlign: 'center', lineHeight: 24 },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  footer: { fontFamily: fonts.body, color: colors.textMuted, fontSize: 13, textAlign: 'center' },
});
