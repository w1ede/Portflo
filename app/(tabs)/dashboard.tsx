/**
 * Dashboard Screen - Hauptübersicht
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Card } from '@/components/Card';
import { Betrag } from '@/components/Betrag';
import { SparklineChart } from '@/components/SparklineChart';
import { NewsCard } from '@/components/NewsCard';
import { GradientButton } from '@/components/GradientButton';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { mockPriceData, mockNews, getDividendsThisWeek } from '@/data/mockData';
import { formatCurrency } from '@/utils/format';

export default function DashboardScreen() {
  const router = useRouter();
  const { portfolio, loadPortfolio, refreshPortfolio } = usePortfolioStore();
  const dividendsThisWeek = getDividendsThisWeek();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    // Lade Portfolio beim ersten Öffnen
    if (!portfolio) {
      loadPortfolio();
    } else {
      // Aktualisiere Preise beim Öffnen (alle 5 Minuten)
      refreshPortfolio();
    }
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshPortfolio();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primaryAccent}
          />
        }
      >
        {/* Depotwert Karte */}
        <Card style={styles.card}>
          <Text style={styles.cardLabel}>Depotwert</Text>
          <View style={styles.valueRow}>
            <Betrag
              value={portfolio?.totalValue || 0}
              size="large"
              currency="EUR"
            />
            <Betrag
              value={portfolio?.totalGainLossPercent || 0}
              showPercent
              size="medium"
            />
          </View>
          <View style={styles.chartContainer}>
            <SparklineChart
              data={mockPriceData['1M']}
              color={portfolio?.totalGainLossPercent && portfolio.totalGainLossPercent >= 0 ? Colors.gainGreen : Colors.lossRed}
            />
          </View>
        </Card>

        {/* Dividenden diese Woche */}
        <Card style={styles.card}>
          <Text style={styles.cardLabel}>Dividenden diese Woche</Text>
          <Text style={styles.dividendAmount}>
            {formatCurrency(
              dividendsThisWeek.reduce((sum, d) => sum + d.amount, 0),
              'EUR'
            )}
          </Text>
          <Text style={styles.dividendCount}>
            {dividendsThisWeek.length} Auszahlung{dividendsThisWeek.length !== 1 ? 'en' : ''}
          </Text>
        </Card>

        {/* Neuigkeiten */}
        <View style={styles.newsSection}>
          <Text style={styles.sectionTitle}>
            Neuigkeiten zu deinen Aktien
          </Text>
          {mockNews.slice(0, 3).map((news) => (
            <NewsCard key={news.id} news={news} />
          ))}
        </View>

        {/* Portfolio hinzufügen Button */}
        <GradientButton
          title="Portfolio hinzufügen"
          onPress={() => router.push('/(tabs)/portfolio')}
          style={{ marginTop: Spacing.lg }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  card: {
    marginBottom: Spacing.md,
  },
  cardLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.sm,
  },
  valueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  chartContainer: {
    marginTop: Spacing.sm,
    height: 40,
  },
  dividendAmount: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.xs,
  },
  dividendCount: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
  newsSection: {
    marginTop: Spacing.md,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.md,
  },
});

