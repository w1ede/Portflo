/**
 * News-Karten-Komponente
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Typography } from '@/constants/theme';
import { NewsItem } from '@/types';
import { formatDateTime } from '@/utils/format';

interface NewsCardProps {
  news: NewsItem;
  onPress?: () => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ news, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.symbol}>{news.symbol}</Text>
        <Text style={styles.date}>{formatDateTime(news.publishedAt)}</Text>
      </View>
      <Text style={styles.title}>{news.title}</Text>
      <Text style={styles.summary} numberOfLines={2}>
        {news.summary}
      </Text>
      <Text style={styles.source}>{news.source}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  symbol: {
    color: Colors.primaryAccent,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
  },
  date: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Typography.fontFamily,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: Typography.fontFamily,
  },
  summary: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
    fontFamily: Typography.fontFamily,
  },
  source: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Typography.fontFamily,
  },
});

