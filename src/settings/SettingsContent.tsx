import { useState, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { JoinMode, PickType } from '@/chooser/chooserMachine';
import { CATEGORIES, CategoryId } from '@/questions/categories';
import { colors } from '@/theme/colors';
import { fonts, type } from '@/theme/type';
import { Button } from '@/ui/Button';
import { Row, Segmented, Stepper, Toggle } from '@/ui/controls';
import { Raised } from '@/ui/Raised';
import { ScreenTitle } from '@/ui/ScreenTitle';

import { useStore } from './store';

function Group({ title, children, tint = colors.surface }: { title: string; children: ReactNode; tint?: string }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle} accessibilityRole="header">
        {title}
      </Text>
      <Raised color={tint} radius={20} faceStyle={styles.groupFace}>
        {children}
      </Raised>
    </View>
  );
}

export function SettingsContent() {
  const { settings, update, setHistory } = useStore();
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
      <ScreenTitle title="Settings" kicker="House rules" kickerColor={colors.pink} />
      <ScrollView contentContainerStyle={styles.content}>
        <Group title="Finger chooser">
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
            <Row label="Vibration (all games)" last>
              <Toggle label="Vibration" value={settings.haptics} onChange={(haptics) => update({ haptics })} />
            </Row>
          )}
        </Group>

        <Group title="Question cards">
          {CATEGORIES.map((c, i) => (
            <Row key={c.id} label={c.adult && !c.label.includes('18+') ? `${c.label} (18+)` : c.label} last={i === CATEGORIES.length - 1}>
              <Toggle
                label={c.label}
                value={settings.categories[c.id] && (!c.adult || settings.adultConfirmed)}
                onChange={(on) => setCategory(c.id, on)}
              />
            </Row>
          ))}
        </Group>

        {askAdult && (
          <Raised color={colors.yellow} radius={20} offset={5} style={styles.confirm} faceStyle={styles.groupFace}>
            <Text style={styles.confirmTitle}>Adults only</Text>
            <Text style={[styles.help, styles.helpOnColor]}>
              Spicy cards and wheels are flirty and a bit embarrassing (never explicit). Only switch this on if
              everyone playing is 18 or older.
            </Text>
            <View style={styles.confirmButtons}>
              <Button
                label="Everyone is 18+"
                onPress={() => {
                  update({ adultConfirmed: true, categories: { ...settings.categories, spicy: true } });
                  setAskAdult(false);
                }}
              />
              <Button label="Cancel" variant="ghost" onPress={() => setAskAdult(false)} />
            </View>
          </Raised>
        )}

        <Button
          label={historyCleared ? 'Question history cleared' : 'Reset question history'}
          variant="ghost"
          icon="refresh"
          style={styles.reset}
          disabled={historyCleared}
          onPress={() => {
            setHistory({});
            setHistoryCleared(true);
          }}
        />
        <Text style={styles.help}>Cards don’t repeat until you’ve seen them all. This starts fresh.</Text>

        <Group title="Adults only">
          <Row label="Everyone playing is 18+" last>
            <Toggle
              label="Everyone playing is 18+"
              onColor={colors.accent}
              value={settings.adultConfirmed}
              onChange={(on) =>
                on
                  ? setAskAdult(true)
                  : update({ adultConfirmed: false, categories: { ...settings.categories, spicy: false } })
              }
            />
          </Row>
        </Group>
        <Text style={styles.help}>Unlocks the Spicy 18+ question cards and Spicy wheels.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, paddingBottom: 48, maxWidth: 640, width: '100%', alignSelf: 'center' },
  group: { marginTop: 8, marginBottom: 16 },
  groupTitle: { ...type.label, marginBottom: 10, marginLeft: 2 },
  groupFace: { paddingHorizontal: 16, paddingVertical: 8 },
  section: { fontFamily: fonts.bodyBold, color: colors.textMuted, fontSize: 14, marginTop: 12, marginBottom: 10 },
  help: { fontFamily: fonts.body, color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 8, marginBottom: 4 },
  helpOnColor: { color: colors.ink },
  confirm: { marginBottom: 16 },
  confirmTitle: { ...type.display, fontSize: 18, marginTop: 8 },
  confirmButtons: { gap: 10, marginTop: 14, marginBottom: 8 },
  reset: { marginTop: 4 },
});
