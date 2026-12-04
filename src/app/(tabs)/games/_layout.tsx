import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/ui/navigation';

export default function GamesLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Games' }} />
      <Stack.Screen name="arrow" options={{ title: 'Spin the Arrow' }} />
      <Stack.Screen name="number" options={{ title: 'Random Number' }} />
      <Stack.Screen name="coin" options={{ title: 'Coin Flip' }} />
      <Stack.Screen name="dice" options={{ title: 'Dice' }} />
    </Stack>
  );
}
