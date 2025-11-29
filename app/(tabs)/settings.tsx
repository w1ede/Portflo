/**
 * Einstellungen Screen
 */

import { Card } from "@/components/Card";
import { GradientButton } from "@/components/GradientButton";
import { BorderRadius, Colors, Spacing, Typography } from "@/constants/theme";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    Alert.alert("Abmelden", "Möchtest du dich wirklich abmelden?", [
      { text: "Abbrechen", style: "cancel" },
      {
        text: "Abmelden",
        style: "destructive",
        onPress: async () => {
          const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
          const isSupabaseConfigured = supabaseUrl && !supabaseUrl.includes("placeholder");

          if (isSupabaseConfigured) {
            await supabase.auth.signOut();
          }
          logout();
          router.replace("/auth");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Einstellungen</Text>
      </View>

      <Card style={styles.card}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Konto</Text>
          {user && (
            <View style={styles.userInfo}>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
          )}
        </View>
      </Card>

      <Card style={styles.card}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>
      </Card>

      <GradientButton title="Abmelden" onPress={handleLogout} style={styles.logoutButton} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.md,
    paddingTop: Spacing.lg,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: "700",
    fontFamily: Typography.fontFamily,
  },
  card: {
    margin: Spacing.md,
    marginTop: 0,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.sm,
  },
  userInfo: {
    marginTop: Spacing.xs,
  },
  userEmail: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
  version: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
  logoutButton: {
    backgroundColor: Colors.lossRed,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    margin: Spacing.md,
    alignItems: "center",
  },
  logoutButtonText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: Typography.fontFamily,
  },
});
