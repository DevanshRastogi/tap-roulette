import { StyleSheet, Text, View } from 'react-native';

import type { Outcome } from '@/chooser/chooserMachine';
import { colors, teamColors, teamNames } from '@/theme/colors';
import { Button } from '@/ui/Button';

interface Props {
  outcome: Outcome;
  /** Colour of the first winner, used to tint the question button. */
  accent: string;
  bottomInset: number;
  onQuestion: () => void;
  onNewRound: () => void;
}

function headline(o: Outcome): { title: string; subtitle: string; questionLabel: string | null } {
  switch (o.type) {
    case 'single':
      return {
        title: 'You’ve been chosen!',
        subtitle: 'Truth, dare, or something deeper?',
        questionLabel: 'Give them a question',
      };
    case 'multiple':
      return {
        title: `${o.winners.length} people picked`,
        subtitle: 'Bright circles are in. Faded ones are safe… for now.',
        questionLabel: 'Questions for the picked',
      };
    case 'ranked':
      return {
        title: 'Turn order is set',
        subtitle: 'Follow the numbers. Number 1 goes first.',
        questionLabel: 'Question for #1',
      };
    case 'teams':
      return { title: 'Teams are set', subtitle: 'Find your colour.', questionLabel: null };
  }
}

export function ResultPanel({ outcome, accent, bottomInset, onQuestion, onNewRound }: Props) {
  const h = headline(outcome);
  const teamSizes =
    outcome.type === 'teams'
      ? Array.from({ length: outcome.teamCount }, (_, t) =>
          Object.values(outcome.teams).filter((x) => x === t).length,
        )
      : [];

  return (
    <View style={[styles.panel, { marginBottom: bottomInset + 16 }]}>
      <Text style={styles.title}>{h.title}</Text>
      <Text style={styles.subtitle}>{h.subtitle}</Text>
      {teamSizes.length > 0 && (
        <View style={styles.teams}>
          {teamSizes.map((n, t) => (
            <View key={t} style={[styles.teamChip, { borderColor: teamColors[t] }]}>
              <View style={[styles.dot, { backgroundColor: teamColors[t] }]} />
              <Text style={styles.teamText}>
                {teamNames[t]} · {n}
              </Text>
            </View>
          ))}
        </View>
      )}
      <View style={styles.buttons}>
        {h.questionLabel && <Button label={h.questionLabel} color={accent} onPress={onQuestion} />}
        <Button label="New round" variant="ghost" onPress={onNewRound} />
      </View>
      <Text style={styles.hint}>Or just put fingers back on the screen to go again.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    maxWidth: 480,
    width: '100%',
    backgroundColor: 'rgba(11,11,18,0.92)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { color: colors.text, fontSize: 26, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: colors.textMuted, fontSize: 15, textAlign: 'center', marginTop: 6 },
  buttons: { gap: 10, marginTop: 18 },
  hint: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 12 },
  teams: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 14 },
  teamChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  teamText: { color: colors.text, fontWeight: '600' },
});
