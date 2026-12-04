import { useNavigation } from 'expo-router';
import { useEffect, useReducer, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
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
import { GlowBackdrop, STAGE } from '@/chooser/GlowBackdrop';
import { haptic } from '@/chooser/haptics';
import { ResultPanel } from '@/chooser/ResultPanel';
import type { TouchEvt } from '@/chooser/touchTypes';
import { useTouches } from '@/chooser/useTouches';
import { WinnerFlood } from '@/chooser/WinnerFlood';
import { WinnerReveal } from '@/chooser/WinnerReveal';
import { QuestionCard } from '@/questions/QuestionCard';
import { useStore } from '@/settings/store';
import { colors, playerColorNames, playerColors, teamColors } from '@/theme/colors';
import { fonts } from '@/theme/type';
import { Button } from '@/ui/Button';
import { stageTabBarStyle } from '@/ui/navigation';

const TEAM_LETTERS = ['A', 'B', 'C', 'D'];
const SOFT_WHITE = 'rgba(255,255,255,0.7)';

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

/** Idle invitation: a slowly turning ring of colours around the prompt. */
function IdleRing() {
  const spin = useSharedValue(0);
  useEffect(() => {
    spin.set(withRepeat(withTiming(360, { duration: 14000, easing: Easing.linear }), -1, false));
  }, [spin]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.get()}deg` }] }));
  return (
    <Animated.View style={[styles.ring, style]}>
      {playerColors.slice(0, 6).map((c, i) => (
        <View
          key={c}
          style={[
            styles.ringDot,
            {
              backgroundColor: c,
              boxShadow: `0px 0px 18px ${c}`,
              transform: [{ rotate: `${i * 60 - 90}deg` }, { translateX: 140 }],
            },
          ]}
        />
      ))}
    </Animated.View>
  );
}

export default function ChooserScreen() {
  const { settings, pickConfig } = useStore();
  const insets = useSafeAreaInsets();
  const [state, dispatch] = useReducer(chooserReducer, pickConfig, initialState);
  const [now, setNow] = useState(() => Date.now());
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

  // ---- Derived UI state ----------------------------------------------------
  const allLifted = state.players.every((p) => !p.down);
  const firstWinner = state.outcome?.winners[0];
  const winnerPlayer = state.players.find((p) => p.id === firstWinner);
  const singleWin = state.phase === 'result' && state.outcome?.type === 'single' && winnerPlayer;
  // Once the reveal is up, only its buttons start the next round (no accidental resets).
  const revealLocked = !!singleWin && allLifted;

  const { ref, handlers } = useTouches((e: TouchEvt) => {
    const t = Date.now();
    setNow(t);
    if (e.type === 'sync') {
      dispatch({ type: 'SYNC', activeIds: e.activeIds, now: t });
    } else if (e.type === 'down') {
      if (revealLocked) return;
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

  const progress = countdownProgress(state, now);
  const accent = winnerPlayer ? playerColors[winnerPlayer.colorIndex] : colors.accent;
  const showPanel = state.phase === 'result' && allLifted && state.outcome && !singleWin;

  // Hide the bottom tab bar for the whole round so it can't steal fingers.
  const navigation = useNavigation();
  const playing = state.phase !== 'idle';
  useEffect(() => {
    navigation.setOptions({ tabBarStyle: playing ? { display: 'none' } : stageTabBarStyle });
  }, [navigation, playing]);

  let hint: { title: string; sub: string } | null = null;
  if (state.phase === 'idle') {
    hint =
      settings.mode === 'hold'
        ? { title: 'Fingers down', sub: 'Everyone hold one finger on the screen' }
        : { title: 'Tap to add', sub: 'One tap per player, then hit Pick' };
  } else if (state.phase === 'collecting' && settings.mode === 'hold') {
    hint = mouseInHoldMode
      ? { title: 'Need more fingers', sub: 'A mouse is one finger. Switch to “Tap to add” in Settings.' }
      : { title: 'Need more fingers', sub: 'At least 2 players' };
  } else if (state.phase === 'collecting' && settings.mode === 'tap' && state.players.length < 2) {
    hint = { title: 'One more', sub: 'At least 2 players' };
  } else if (state.phase === 'countdown') {
    hint = { title: 'Hold still…', sub: '' };
  }

  return (
    <View style={styles.root}>
      <GlowBackdrop />

      {/* Touch surface: fills the screen, everything visual sits on top with pointerEvents none. */}
      <View ref={ref} style={StyleSheet.absoluteFill} {...handlers} />

      {singleWin && (
        <WinnerFlood
          key={'flood' + winnerPlayer.id + state.choosingStartedAt}
          x={winnerPlayer.x}
          y={winnerPlayer.y}
          color={playerColors[winnerPlayer.colorIndex]}
        />
      )}

      {hint && (
        <View pointerEvents="none" style={styles.hint}>
          {state.phase === 'idle' && <IdleRing />}
          <Text style={styles.hintTitle}>{hint.title}</Text>
          {hint.sub ? <Text style={styles.hintSub}>{hint.sub}</Text> : null}
        </View>
      )}

      {/* Circles step aside once the winner's reveal takes over the screen. */}
      {!revealLocked &&
        views.map(({ p, look, color, label }) => (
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

      {state.phase === 'idle' && (
        <View pointerEvents="none" style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
          <Text style={styles.brand}>TAP ROULETTE</Text>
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

      {singleWin && (
        <WinnerReveal
          key={'reveal' + winnerPlayer.id + state.choosingStartedAt}
          color={playerColors[winnerPlayer.colorIndex]}
          colorName={playerColorNames[winnerPlayer.colorIndex]}
          x={winnerPlayer.x}
          y={winnerPlayer.y}
          waiting={!allLifted}
          onNextRound={() => dispatch({ type: 'RESET' })}
        />
      )}

      {/* Several winners, turn order or teams: a short summary card. */}
      {showPanel && state.outcome && (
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

      <QuestionCard visible={questionOpen} accent={accent} onClose={() => setQuestionOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: STAGE, overflow: 'hidden' },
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
  ring: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringDot: { position: 'absolute', width: 22, height: 22, borderRadius: 11 },
  hintTitle: {
    fontFamily: fonts.displayBlack,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -2,
    color: '#FFFFFF',
    textAlign: 'center',
    maxWidth: 240,
  },
  hintSub: { fontFamily: fonts.bodyMedium, color: SOFT_WHITE, fontSize: 15, textAlign: 'center', marginTop: 10, maxWidth: 200 },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  brand: { fontFamily: fonts.display, fontSize: 13, letterSpacing: 1, color: SOFT_WHITE },
  bottomBar: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  resultBar: { paddingHorizontal: 16 },
  tapButtons: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  pickButton: { minWidth: 180 },
});
