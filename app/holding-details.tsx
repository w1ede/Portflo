/**
 * Wertpapier-Details Screen
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { Card } from '@/components/Card';
import { Betrag } from '@/components/Betrag';
import { PriceChart } from '@/components/PriceChart';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { GradientButton } from '@/components/GradientButton';
import { mockPriceData } from '@/data/mockData';
import { formatCurrency, formatDate } from '@/utils/format';
import { getHistoricalPrices, getChartRange } from '@/lib/financeApi';

export default function HoldingDetailsScreen() {
  const router = useRouter();
  const { holdingId } = useLocalSearchParams();
  const { portfolio, selectedHolding, setSelectedHolding, refreshPortfolio } = usePortfolioStore();
  const [chartData, setChartData] = useState(mockPriceData['1M']);
  const [selectedRange, setSelectedRange] = useState<'1T' | '1W' | '1M' | '1J' | 'MAX'>('1M');
  const [loadingChart, setLoadingChart] = useState(false);
  
  const holding = selectedHolding || portfolio?.holdings.find(h => h.id === holdingId);

  useEffect(() => {
    if (holding) {
      loadChartData(selectedRange);
      // Aktualisiere Preis beim Öffnen
      refreshPortfolio();
    }
  }, [holding, selectedRange]);

  const loadChartData = async (range: '1T' | '1W' | '1M' | '1J' | 'MAX') => {
    if (!holding) return;
    
    setLoadingChart(true);
    try {
      const yahooRange = getChartRange(range);
      const historical = await getHistoricalPrices(holding.symbol, yahooRange);
      
      if (historical.length > 0) {
        // Konvertiere HistoricalPrice zu PriceData
        const priceData = historical.map(h => ({
          timestamp: h.timestamp,
          price: h.price,
        }));
        setChartData(priceData);
      }
    } catch (error) {
      console.error('Error loading chart data:', error);
      // Fallback zu Mock-Daten
      setChartData(mockPriceData[range] || mockPriceData['1M']);
    } finally {
      setLoadingChart(false);
    }
  };

  if (!holding) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Holding nicht gefunden</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.symbol}>{holding.symbol}</Text>
          <Text style={styles.name}>{holding.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.currentPrice}>
              {formatCurrency(holding.currentPrice, 'EUR')}
            </Text>
            <Betrag
              value={holding.gainLossPercent}
              showPercent
              size="large"
            />
          </View>
        </View>

        {/* Chart */}
        <Card style={styles.chartCard}>
          <PriceChart 
            data={chartData} 
            height={250}
            selectedRange={selectedRange}
            onRangeChange={(range) => {
              setSelectedRange(range);
              loadChartData(range);
            }}
            loading={loadingChart}
          />
        </Card>

        {/* Position */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Position</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Kaufpreis:</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(holding.averagePrice, 'EUR')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Durchschnittskurs:</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(holding.averagePrice, 'EUR')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Aktueller Kurs:</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(holding.currentPrice, 'EUR')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Menge:</Text>
            <Text style={styles.infoValue}>{holding.quantity}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Gesamtwert:</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(holding.totalValue, 'EUR')}
            </Text>
          </View>
          <View style={[styles.infoRow, styles.gainLossRow]}>
            <Text style={styles.infoLabel}>Kursentwicklung:</Text>
            <Betrag value={holding.gainLoss} currency="EUR" size="medium" />
          </View>
        </Card>

        {/* Dividenden */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Dividenden</Text>
          {holding.dividends.length > 0 ? (
            holding.dividends.map((dividend) => (
              <View key={dividend.id} style={styles.dividendRow}>
                <View>
                  <Text style={styles.dividendDate}>
                    {formatDate(dividend.date)}
                  </Text>
                  <Text style={styles.dividendAmount}>
                    {formatCurrency(dividend.amount, dividend.currency)}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noDividends}>
              Keine Dividenden verfügbar
            </Text>
          )}
        </Card>

        {/* News */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>News zum Unternehmen</Text>
          <Text style={styles.newsPlaceholder}>
            News-Funktion wird in Kürze verfügbar sein.
          </Text>
        </Card>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <GradientButton
            title="Bearbeiten"
            onPress={() => {
              setSelectedHolding(holding);
              router.push(`/edit-holding?holdingId=${holding.id}`);
            }}
          />
        </View>
      </ScrollView>
    </View>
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
  header: {
    marginBottom: Spacing.lg,
  },
  symbol: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
    marginBottom: 4,
  },
  name: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentPrice: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
  },
  chartCard: {
    marginBottom: Spacing.md,
  },
  card: {
    marginBottom: Spacing.md,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  gainLossRow: {
    borderBottomWidth: 0,
    marginTop: Spacing.xs,
  },
  infoLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
  infoValue: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  dividendRow: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dividendDate: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Typography.fontFamily,
    marginBottom: 4,
  },
  dividendAmount: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  noDividends: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    fontStyle: 'italic',
  },
  newsPlaceholder: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    fontStyle: 'italic',
  },
  errorText: {
    color: Colors.error,
    fontSize: 16,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  actionsContainer: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  editButton: {
    backgroundColor: Colors.primaryAccent,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  editButtonText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
});

