/**
 * Root Layout - Hauptnavigation
 */

import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import * as SplashScreen from 'expo-splash-screen';
import { Colors } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { supabase } from '@/lib/supabase';

// Splash Screen bis App geladen ist anzeigen
SplashScreen.preventAutoHideAsync();

const customDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.primaryAccent,
    background: Colors.primaryStrong,
    card: Colors.cardBackground,
    text: Colors.textPrimary,
    border: Colors.border,
    notification: Colors.primaryAccent,
  },
};

export default function RootLayout() {
  const { setUser, setLoading } = useAuthStore();
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    // Fonts werden systemseitig verwendet (Inter ist auf den meisten Systemen verfügbar)
    // Für eine vollständige Inter-Integration würde man @expo-google-fonts/inter verwenden
    setFontsLoaded(true);

    // Prüfe ob Supabase konfiguriert ist
    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
    const isSupabaseConfigured = supabaseUrl && !supabaseUrl.includes('placeholder');

    if (isSupabaseConfigured) {
      // Prüfe Auth-Status beim Start
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
          });
        }
        setLoading(false);
        if (fontsLoaded) {
          SplashScreen.hideAsync();
        }
      });

      // Höre auf Auth-Änderungen
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
          });
        } else {
          setUser(null);
        }
      });

      return () => subscription.unsubscribe();
    } else {
      // Ohne Supabase: Direkt Splash Screen verstecken
      setLoading(false);
      if (fontsLoaded) {
        SplashScreen.hideAsync();
      }
    }
  }, [fontsLoaded]);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider value={customDarkTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="splash" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="holding-details"
          options={{
            presentation: 'card',
            headerShown: true,
            headerStyle: { backgroundColor: Colors.background },
            headerTintColor: Colors.textPrimary,
            headerTitle: 'Details',
            headerTitleStyle: { color: Colors.textPrimary },
          }}
        />
        <Stack.Screen
          name="add-holding"
          options={{
            presentation: 'card',
            headerShown: true,
            headerStyle: { backgroundColor: Colors.background },
            headerTintColor: Colors.textPrimary,
            headerTitle: 'Wertpapier hinzufügen',
            headerTitleStyle: { color: Colors.textPrimary },
          }}
        />
        <Stack.Screen
          name="import-portfolio"
          options={{
            presentation: 'card',
            headerShown: true,
            headerStyle: { backgroundColor: Colors.background },
            headerTintColor: Colors.textPrimary,
            headerTitle: 'Portfolio importieren',
            headerTitleStyle: { color: Colors.textPrimary },
          }}
        />
        <Stack.Screen
          name="edit-holding"
          options={{
            presentation: 'card',
            headerShown: true,
            headerStyle: { backgroundColor: Colors.background },
            headerTintColor: Colors.textPrimary,
            headerTitle: 'Wertpapier bearbeiten',
            headerTitleStyle: { color: Colors.textPrimary },
          }}
        />
      </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}
