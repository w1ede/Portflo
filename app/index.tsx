/**
 * Entry Point - Weiterleitung zum Splash Screen
 */

import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return null; // Oder ein Loading-Spinner
  }

  // Weiterleitung basierend auf Auth-Status
  if (isAuthenticated) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  return <Redirect href="/splash" />;
}

