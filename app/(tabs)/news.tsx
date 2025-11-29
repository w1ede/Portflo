/**
 * News Screen - Alle Neuigkeiten
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing } from '@/constants/theme';
import { NewsCard } from '@/components/NewsCard';
import { mockNews } from '@/data/mockData';

export default function NewsScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Neuigkeiten</Text>
      </View>
      <FlatList
        data={mockNews}
        renderItem={({ item }) => <NewsCard news={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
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
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
  },
  listContent: {
    padding: Spacing.md,
    paddingTop: 0,
  },
});

