/**
 * Tab Navigation Layout
 */

import { Tabs } from 'expo-router';
import React from 'react';
import { Colors, Typography, Shadows } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primaryAccent,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.cardBackground,
          borderTopColor: Colors.divider,
          borderTopWidth: 1,
          ...Shadows.card,
        },
        tabBarLabelStyle: {
          fontFamily: Typography.fontFamily,
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="chart.bar.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="portfolio"
        options={{
          title: 'Portfolio',
          tabBarIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="briefcase.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="news"
        options={{
          title: 'News',
          tabBarIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="newspaper.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Einstellungen',
          tabBarIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="gearshape.fill" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
