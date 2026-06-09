import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ServicesProvider } from '@/context/ServicesContext';
import { colors } from '@/constants/theme';
import { initDatabase } from '@/services/database/db';
import { useAutoSync } from '@/hooks/useAutoSync';

export const unstable_settings = {
  anchor: '(tabs)',
};

function AuthGuard() {
  const { token, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  useAutoSync();

  useEffect(() => {
    if (isLoading) return;
    const onLoginScreen = segments[0] === 'login';
    if (!token && !onLoginScreen) {
      router.replace('/login');
    } else if (token && onLoginScreen) {
      router.replace('/(tabs)');
    }
  }, [token, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.paper, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="rota" />
        <Stack.Screen name="coletar" />
        <Stack.Screen name="historico" />
        <Stack.Screen name="sincronizacao" />
        <Stack.Screen name="mapas" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    initDatabase().catch(console.error);
  }, []);

  return (
    <ServicesProvider>
      <AuthProvider>
        <AuthGuard />
      </AuthProvider>
    </ServicesProvider>
  );
}
