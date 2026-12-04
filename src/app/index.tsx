import { useEffect, useReducer, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ChooserState,
  Player,
  chooserReducer,
  countdownProgress,
  initialState,
  suspenseHighlight,
} from '@/chooser/chooserMachine';
import { CircleLook, FingerCircle } from '@/chooser/FingerCircle';
import { haptic } from '@/chooser/haptics';
import { ResultPanel } from '@/chooser/ResultPanel';
import type { TouchEvt } from '@/chooser/touchTypes';
import { useTouches } from '@/chooser/useTouches';
import { WinnerFlood } from '@/chooser/WinnerFlood';
import { QuestionCard } from '@/questions/QuestionCard';
import { SettingsSheet } from '@/settings/SettingsSheet';
import { useStore } from '@/settings/store';
import { colors, playerColors, teamColors } from '@/theme/colors';
import { Button } from '@/ui/Button';

const TEAM_LETTERS = ['A', 'B', 'C', 'D'];

/** How each circle should look, and what it's labelled, right now. */
function circleView(state: ChooserState, p: Player, now: number): { look: CircleLook; color: string; label?: string } {
  const color = playerColors[p.colorIndex];
  const o = state.outcome;
  if (state.phase === 'choosing' && o && state.choosingStartedAt !== null) {
    const ids = state.players.map((x) => x.id);
    const landOn = o.winners[0] ?? ids[0];
    const lit = suspenseHighlight(ids, landOn, now - state.choosingStartedAt);
    return { look: lit === p.id ? 'highlight' : 'normal', color };
  }
  if (state.phase === 'result' && o) {
    switch (o.type) {
      case 'single':
      case 'multiple':
        return { look: o.winners.includes(p.id) ? 'winner' : 'loser', color };
      case 'ranked': {
        const rank = o.winners.indexOf(p.id) + 1;
        return { look: rank === 1 ? 'winner' : 'normal', color, label: String(rank) };
      }
      case 'teams': {
        const t = o.teams[p.id] ?? 0;
        return { look: 'normal', color: teamColors[t], label: TEAM_LETTERS[t] };
      }
    }
  }
  return { look: 'normal', color };
}

export default function ChooserScreen() {
  const { settings, pickConfig } = useStore();
  const insets = useSafeAreaInsets();
  const [state, dispatch] = useReducer(chooserReducer, pickConfig, initialState);
  const [now, setNow] = useState(() => Date.now());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [questionOpen, setQuestionOpen] = useState(false);
  const [mouseInHoldMode, setMouseInHoldMode] = useState(false);

  // Settings changed (or loaded from storage): start a fresh round with them.
  useEffect(() => {
    dispatch({ type: 'SET_CONFIG', config: pickConfig });
  }, [pickConfig]);

  // Clock: only runs while something is animating towards a deadline.
  const ticking = state.phase === 'countdown' || state.phase === 'choosing';
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      dispatch({ type: 'TICK', now: t });
    }, 30);
    return () => clearInterval(id);
  }, [ticking]);

  const { ref, handlers } = useTouches((e: TouchEvt) => {
    const t = Date.now();
    setNow(t);
    if (e.type === 'sync') {
      dispatch({ type: 'SYNC', activeIds: e.activeIds, now: t });
    } else if (e.type === 'down') {
      if (e.pointerType === 'mouse' && settings.mode === 'hold') setMouseInHoldMode(true);
      dispatch({ type: 'DOWN', pointerId: e.id, x: e.x, y: e.y, now: t });
    } else if (e.type === 'move') {
      dispatch({ type: 'MOVE', pointerId: e.id, x: e.x, y: e.y });
    } else {
      dispatch({ type: 'UP', pointerId: e.id, now: t });
    }
  });

  // ---- Haptics -------------------------------------------------------------
  const h = settings.haptics;
  const prevCount = useRef(0);
  useEffect(() => {
    if (state.players.length > prevCount.current && state.phase !== 'result') haptic.tap(h);
    prevCount.current = state.players.length;
  }, [state.players.length, state.phase, h]);

  useEffect(() => {
    if (state.phase === 'choosing') haptic.pick(h);
    if (state.phase === 'result') haptic.win(h);
  }, [state.phase, h]);

  const views = state.players.map((p) => ({ p, ...circleView(state, p, now) }));
  const lit = state.phase === 'choosing' ? views.find((v) => v.look === 'highlight')?.p.id : undefined;
  useEffect(() => {
    if (lit) haptic.tick(h);
  }, [lit, h]);

  // ---- Derived UI state ----------------------------------------------------
  const progress = countdownProgress(state, now);
  const allLifted = state.players.every((p) => !p.down);
  const showResult = state.phase === 'result' && allLifted && state.outcome;
  const firstWinner = state.outcome?.winners[0];
  const winnerPlayer = state.players.find((p) => p.id === firstWinner);
  const accent = winnerPlayer ? playerColors[winnerPlayer.colorIndex] : colors.accent;
  const busy = state.phase === 'countdown' || state.phase === 'choosing';
  const showChrome = !busy && !(state.phase === 'result' && !allLifted);

  let hint: { title: string; sub: string } | null = null;
  if (state.phase === 'idle') {
    hint =
      settings.mode === 'hold'
        ? { title: 'Everyone, put a finger on the screen', sub: 'Hold still. A pick happens after 3 seconds.' }
        : { title: 'Tap once for each player', sub: 'Tap a dot again to remove it.' };
  } else if (state.phase === 'collecting' && settings.mode === 'hold') {
    hint = mouseInHoldMode
      ? {
          title: 'A mouse is only one finger',
          sub: 'Switch to “Tap to add” in Settings to play with a mouse.',
        }
      : { title: 'Waiting for more fingers…', sub: 'At least 2 players needed.' };
  } else if (state.phase === 'collecting' && settings.mode === 'tap' && state.players.length < 2) {
    hint = { title: 'Add at least one more player', sub: '' };
  }

  return (
    <View style={styles.root}>
      {/* Touch surface: fills the screen, everything visual sits on top with pointerEvents none. */}
      <View ref={ref} style={StyleSheet.absoluteFill} {...handlers} />

      {state.phase === 'result' && state.outcome?.type === 'single' && winnerPlayer && (
        <WinnerFlood
          key={winnerPlayer.id + state.choosingStartedAt}
          x={winnerPlayer.x}
          y={winnerPlayer.y}
          color={playerColors[winnerPlayer.colorIndex]}
        />
      )}

      {hint && (
        <View pointerEvents="none" style={styles.hint}>
          <Text style={styles.hintTitle}>{hint.title}</Text>
          {hint.sub ? <Text style={styles.hintSub}>{hint.sub}</Text> : null}
        </View>
      )}

      {views.map(({ p, look, color, label }) => (
        <FingerCircle
          key={p.id + ':' + p.colorIndex}
          x={p.x}
          y={p.y}
          color={color}
          look={look}
          label={label}
          progress={state.phase === 'countdown' ? progress : 0}
        />
      ))}

      {showChrome && (
        <View pointerEvents="box-none" style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <View pointerEvents="none">
            <Text style={styles.brand}>TAP ROULETTE</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            hitSlop={12}
            onPress={() => setSettingsOpen(true)}
            style={styles.gear}>
            <Text style={styles.gearText}>⚙︎</Text>
          </Pressable>
        </View>
      )}

      {settings.mode === 'tap' && state.phase === 'collecting' && (
        <View pointerEvents="box-none" style={[styles.bottomBar, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.tapButtons}>
            <Button label="Clear" variant="ghost" onPress={() => dispatch({ type: 'RESET' })} />
            <Button
              label={state.players.length >= 2 ? `Pick from ${state.players.length}` : 'Pick'}
              disabled={state.players.length < 2}
              style={styles.pickButton}
              onPress={() => dispatch({ type: 'GO', now: Date.now() })}
            />
          </View>
        </View>
      )}

      {showResult && state.outcome && (
        <View pointerEvents="box-none" style={[styles.bottomBar, styles.resultBar]}>
          <ResultPanel
            outcome={state.outcome}
            accent={accent}
            bottomInset={insets.bottom}
            onQuestion={() => setQuestionOpen(true)}
            onNewRound={() => dispatch({ type: 'RESET' })}
          />
        </View>
      )}

      <SettingsSheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <QuestionCard visible={questionOpen} accent={accent} onClose={() => setQuestionOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  hint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  hintTitle: { color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  hintSub: { color: colors.textMuted, fontSize: 15, textAlign: 'center', marginTop: 10 },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  brand: { color: colors.textMuted, fontSize: 15, fontWeight: '800', letterSpacing: 1.5 },
  gear: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearText: { color: colors.text, fontSize: 22 },
  bottomBar: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  resultBar: { paddingHorizontal: 16 },
  tapButtons: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  pickButton: { minWidth: 180 },
});
