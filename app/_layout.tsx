import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="rota" />
        <Stack.Screen name="coletar" />
        <Stack.Screen name="historico" />
        <Stack.Screen name="sincronizacao" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
