/**
 * Authentifizierungs-Screen (Login & Registrierung)
 */

import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function AuthScreen() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { setUser, setLoading: setAuthLoading } = useAuthStore();

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("Fehler", "Bitte fülle alle Felder aus.");
      return;
    }

    setLoading(true);
    setAuthLoading(true);

    try {
      // Prüfe ob Supabase konfiguriert ist
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const isSupabaseConfigured = supabaseUrl && !supabaseUrl.includes("placeholder");

      if (isSupabaseConfigured) {
        // Echte Supabase-Authentifizierung
        if (isLogin) {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (error) throw error;

          if (data.user) {
            setUser({
              id: data.user.id,
              email: data.user.email || "",
            });
            router.replace("/(tabs)/dashboard");
          }
        } else {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
          });

          if (error) throw error;

          Alert.alert("Erfolg", "Konto erstellt! Bitte bestätige deine E-Mail-Adresse.", [
            {
              text: "OK",
              onPress: () => setIsLogin(true),
            },
          ]);
        }
      } else {
        // Mock-Auth für Development (ohne Supabase)
        // Simuliere eine kurze Verzögerung
        await new Promise((resolve) => setTimeout(resolve, 500));

        setUser({
          id: "mock-user-id",
          email: email,
        });
        router.replace("/(tabs)/dashboard");
      }
    } catch (error: any) {
      Alert.alert("Fehler", error.message || "Ein Fehler ist aufgetreten.");
    } finally {
      setLoading(false);
      setAuthLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>Portflo</Text>
          <Text style={styles.subtitle}>{isLogin ? "Willkommen zurück" : "Konto erstellen"}</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="E-Mail"
            placeholderTextColor={Colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <TextInput
            style={styles.input}
            placeholder="Passwort"
            placeholderTextColor={Colors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
          />

          <GradientButton
            title={loading ? "Lädt..." : isLogin ? "Anmelden" : "Konto erstellen"}
            onPress={handleAuth}
            disabled={loading}
            loading={loading}
            style={styles.button}
          />

          {/* Test-Button für Development (nur wenn keine E-Mail eingegeben) */}
          {__DEV__ && !email && (
            <TouchableOpacity
              style={[styles.button, styles.testButton]}
              onPress={() => {
                setEmail("test@example.com");
                setPassword("test123456");
              }}
            >
              <Text style={styles.buttonText}>Test-Daten füllen</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.switchButton} onPress={() => setIsLogin(!isLogin)}>
            <Text style={styles.switchText}>
              {isLogin ? "Noch kein Konto? Registrieren" : "Bereits ein Konto? Anmelden"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Spacing.lg,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  logo: {
    fontSize: 42,
    fontWeight: "700",
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textSecondary,
    fontFamily: Typography.fontFamily,
  },
  form: {
    width: "100%",
  },
  input: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Typography.fontFamily,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  button: {
    backgroundColor: Colors.primaryAccent,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
    marginTop: Spacing.md,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  testButton: {
    backgroundColor: Colors.cardBackground,
    borderWidth: 1,
    borderColor: Colors.primaryAccent,
    marginTop: Spacing.sm,
  },
  buttonText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: Typography.fontFamily,
  },
  switchButton: {
    marginTop: Spacing.md,
    alignItems: "center",
  },
  switchText: {
    color: Colors.primaryAccent,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
});
