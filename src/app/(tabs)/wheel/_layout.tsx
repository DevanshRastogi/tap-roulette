import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/ui/navigation';

export default function WheelLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Wheels' }} />
      <Stack.Screen name="[id]" options={{ title: '' }} />
      <Stack.Screen name="edit" options={{ title: 'Edit wheel', presentation: 'modal' }} />
    </Stack>
  );
}
