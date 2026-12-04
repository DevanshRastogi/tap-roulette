import { LexendMega_800ExtraBold, LexendMega_900Black } from '@expo-google-fonts/lexend-mega';
import {
  PublicSans_400Regular,
  PublicSans_600SemiBold,
  PublicSans_800ExtraBold,
} from '@expo-google-fonts/public-sans';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { StoreProvider } from '@/settings/store';
import { colors } from '@/theme/colors';

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, primary: colors.ink },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    LexendMega_800ExtraBold,
    LexendMega_900Black,
    PublicSans_400Regular,
    PublicSans_600SemiBold,
    PublicSans_800ExtraBold,
  });

  // Hold on a blank paper screen for the moment the fonts take, so nothing reflows.
  // If they fail, carry on with the system font rather than a blank app.
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <ThemeProvider value={theme}>
      <StoreProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
      </StoreProvider>
    </ThemeProvider>
  );
}
