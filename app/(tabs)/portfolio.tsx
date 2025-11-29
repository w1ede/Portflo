/**
 * Portfolio Screen - Liste aller Holdings
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing } from '@/constants/theme';
import { Card } from '@/components/Card';
import { Betrag } from '@/components/Betrag';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { Holding } from '@/types';
import { formatCurrency } from '@/utils/format';

export default function PortfolioScreen() {
  const router = useRouter();
  const { portfolio, setSelectedHolding, loadPortfolio, refreshPortfolio, isLoading } = usePortfolioStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    // Lade Portfolio beim ersten Öffnen
    if (!portfolio) {
      loadPortfolio();
    }
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshPortfolio();
    setRefreshing(false);
  };

  const handleHoldingPress = (holding: Holding) => {
    setSelectedHolding(holding);
    router.push('/holding-details');
  };

  const handleHoldingLongPress = (holding: Holding) => {
    Alert.alert(
      holding.symbol,
      'Was möchtest du tun?',
      [
        {
          text: 'Bearbeiten',
          onPress: () => {
            setSelectedHolding(holding);
            router.push(`/edit-holding?holdingId=${holding.id}`);
          },
        },
        {
          text: 'Löschen',
          style: 'destructive',
          onPress: () => handleDeleteHolding(holding),
        },
        { text: 'Abbrechen', style: 'cancel' },
      ]
    );
  };

  const handleDeleteHolding = (holding: Holding) => {
    Alert.alert(
      'Wertpapier löschen',
      `Möchtest du "${holding.symbol} - ${holding.name}" wirklich löschen?`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Löschen',
          style: 'destructive',
          onPress: async () => {
            try {
              const { holdingService } = await import('@/lib/supabaseDatabase');
              const success = await holdingService.deleteHolding(holding.id);
              if (success) {
                await refreshPortfolio();
                Alert.alert('Erfolg', 'Wertpapier erfolgreich gelöscht!');
              } else {
                Alert.alert('Fehler', 'Fehler beim Löschen');
              }
            } catch (error: any) {
              Alert.alert('Fehler', error.message || 'Ein Fehler ist aufgetreten');
            }
          },
        },
      ]
    );
  };

  const renderHolding = ({ item }: { item: Holding }) => (
    <TouchableOpacity
      onPress={() => handleHoldingPress(item)}
      onLongPress={() => handleHoldingLongPress(item)}
      activeOpacity={0.7}
    >
      <Card style={styles.holdingCard}>
        <View style={styles.holdingHeader}>
          <View>
            <Text style={styles.symbol}>{item.symbol}</Text>
            <Text style={styles.name}>{item.name}</Text>
          </View>
          <View style={styles.values}>
            <Betrag
              value={item.gainLossPercent}
              showPercent
              size="medium"
            />
            <Text style={styles.totalValue}>
              {formatCurrency(item.totalValue, 'EUR')}
            </Text>
          </View>
        </View>
        <View style={styles.holdingDetails}>
          <Text style={styles.detailText}>
            {item.quantity} × {formatCurrency(item.currentPrice, 'EUR')}
          </Text>
          <Betrag value={item.gainLoss} currency="EUR" size="small" />
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={portfolio?.holdings || []}
        renderItem={renderHolding}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primaryAccent}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Portfolio</Text>
              <View style={styles.headerButtons}>
                <TouchableOpacity
                  style={[styles.addButton, styles.importButton]}
                  onPress={() => router.push('/import-portfolio')}
                >
                  <Text style={styles.importButtonText}>📥</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => router.push('/add-holding')}
                >
                  <Text style={styles.addButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
            {portfolio && (
              <View style={styles.summary}>
                <Text style={styles.summaryLabel}>Gesamtwert</Text>
                <Betrag
                  value={portfolio.totalValue}
                  size="large"
                  currency="EUR"
                />
                <Betrag
                  value={portfolio.totalGainLossPercent}
                  showPercent
                  size="medium"
                />
              </View>
            )}
            {(!portfolio || portfolio.holdings.length === 0) && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>
                  Noch keine Wertpapiere im Portfolio
                </Text>
                <TouchableOpacity
                  style={styles.emptyAddButton}
                  onPress={() => router.push('/add-holding')}
                >
                  <Text style={styles.emptyAddButtonText}>
                    Erstes Wertpapier hinzufügen
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    padding: Spacing.md,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  addButton: {
    backgroundColor: Colors.primaryAccent,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  importButton: {
    backgroundColor: Colors.cardBackground,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  addButtonText: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  importButtonText: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontFamily: Typography.fontFamily,
  },
  summary: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    padding: Spacing.md,
  },
  summaryLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.xs,
  },
  holdingCard: {
    marginBottom: Spacing.md,
  },
  holdingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  symbol: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
    marginBottom: 4,
  },
  name: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
  values: {
    alignItems: 'flex-end',
  },
  totalValue: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
    marginTop: 4,
  },
  holdingDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  detailText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyStateText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  emptyAddButton: {
    backgroundColor: Colors.primaryAccent,
    borderRadius: 12,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  emptyAddButtonText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
});

