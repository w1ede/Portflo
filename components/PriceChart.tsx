/**
 * Preis-Chart Komponente mit Victory Native
 */

import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { VictoryChart, VictoryLine, VictoryArea, VictoryAxis, VictoryTheme } from 'victory-native';
import { Colors, Typography, BorderRadius } from '@/constants/theme';
import { PriceData } from '@/types';
import { formatCurrency } from '@/utils/format';

interface PriceChartProps {
  data: PriceData[];
  height?: number;
  selectedRange?: '1T' | '1W' | '1M' | '1J' | 'MAX';
  onRangeChange?: (range: '1T' | '1W' | '1M' | '1J' | 'MAX') => void;
  loading?: boolean;
}

const timeRanges = ['1T', '1W', '1M', '1J', 'MAX'] as const;
type TimeRange = typeof timeRanges[number];

export const PriceChart: React.FC<PriceChartProps> = ({ 
  data, 
  height = 250,
  selectedRange: externalRange,
  onRangeChange,
  loading = false,
}) => {
  const [internalRange, setInternalRange] = useState<TimeRange>('1M');
  const selectedRange = externalRange || internalRange;

  // Transformiere Daten für Victory
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    return data.map((point, index) => ({
      x: index, // Verwende Index statt Timestamp für bessere Darstellung
      y: point.price,
      timestamp: point.timestamp,
    }));
  }, [data]);

  // Berechne Min/Max für Domain
  const prices = useMemo(() => data.map(d => d.price), [data]);
  const minPrice = useMemo(() => Math.min(...prices), [prices]);
  const maxPrice = useMemo(() => Math.max(...prices), [prices]);
  const priceRange = maxPrice - minPrice;
  const padding = priceRange * 0.1; // 10% Padding oben und unten

  // Bestimme Chart-Farbe basierend auf Trend
  const chartColor = useMemo(() => {
    if (data.length < 2) return Colors.primaryAccent;
    const firstPrice = data[0].price;
    const lastPrice = data[data.length - 1].price;
    return lastPrice >= firstPrice ? Colors.gainGreen : Colors.lossRed;
  }, [data]);

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.rangeSelector}>
          {timeRanges.map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.rangeButton,
                selectedRange === range && styles.rangeButtonActive,
              ]}
              disabled
            >
              <Text
                style={[
                  styles.rangeButtonText,
                  selectedRange === range && styles.rangeButtonTextActive,
                ]}
              >
                {range}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={[styles.chartContainer, { height }]}>
          <ActivityIndicator size="large" color={Colors.primaryAccent} />
          <Text style={styles.loadingText}>Lade Chart-Daten...</Text>
        </View>
      </View>
    );
  }

  if (!data || data.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.rangeSelector}>
          {timeRanges.map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.rangeButton,
                selectedRange === range && styles.rangeButtonActive,
              ]}
              disabled
            >
              <Text
                style={[
                  styles.rangeButtonText,
                  selectedRange === range && styles.rangeButtonTextActive,
                ]}
              >
                {range}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={[styles.chartContainer, { height }]}>
          <Text style={styles.noDataText}>Keine Daten verfügbar</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.rangeSelector}>
        {timeRanges.map((range) => (
          <TouchableOpacity
            key={range}
            style={[
              styles.rangeButton,
              selectedRange === range && styles.rangeButtonActive,
            ]}
            onPress={() => {
              const newRange = range as TimeRange;
              if (onRangeChange) {
                onRangeChange(newRange);
              } else {
                setInternalRange(newRange);
              }
            }}
          >
            <Text
              style={[
                styles.rangeButtonText,
                selectedRange === range && styles.rangeButtonTextActive,
              ]}
            >
              {range}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <View style={[styles.chartContainer, { height }]}>
        <VictoryChart
          height={height}
          padding={{ left: 50, right: 20, top: 20, bottom: 40 }}
          domain={{ 
            y: [Math.max(0, minPrice - padding), maxPrice + padding],
            x: [0, Math.max(0, chartData.length - 1)]
          }}
          theme={VictoryTheme.material}
        >
          {/* Y-Achse (Preise) */}
          <VictoryAxis
            dependentAxis
            style={{
              axis: { stroke: Colors.divider, strokeWidth: 1 },
              tickLabels: { 
                fill: Colors.textSecondary, 
                fontSize: 10,
                fontFamily: Typography.fontFamily,
              },
              grid: { 
                stroke: Colors.divider, 
                strokeDasharray: '4 4',
                strokeWidth: 0.5,
              },
            }}
            tickFormat={(t) => {
              // Formatiere Preise kompakt
              if (t >= 1000) {
                return `${(t / 1000).toFixed(1)}k`;
              }
              return t.toFixed(0);
            }}
          />
          
          {/* X-Achse (Zeit) */}
          <VictoryAxis
            style={{
              axis: { stroke: Colors.divider, strokeWidth: 1 },
              tickLabels: { 
                fill: Colors.textSecondary, 
                fontSize: 10,
                fontFamily: Typography.fontFamily,
              },
              grid: { 
                stroke: Colors.divider, 
                strokeDasharray: '4 4',
                strokeWidth: 0.5,
              },
            }}
            tickFormat={(t, index) => {
              // Zeige nur einige Labels für bessere Lesbarkeit
              const totalTicks = chartData.length;
              if (totalTicks <= 5) return index;
              const step = Math.ceil(totalTicks / 5);
              return index % step === 0 ? index : '';
            }}
          />
          
          {/* Area unter der Linie */}
          <VictoryArea
            data={chartData}
            style={{
              data: {
                fill: chartColor,
                fillOpacity: 0.2,
              },
            }}
            interpolation="monotoneX"
          />
          
          {/* Preis-Linie */}
          <VictoryLine
            data={chartData}
            style={{
              data: {
                stroke: chartColor,
                strokeWidth: 2,
              },
            }}
            interpolation="monotoneX"
          />
        </VictoryChart>
        
        {/* Preis-Info */}
        <View style={styles.priceInfo}>
          <View style={styles.priceInfoRow}>
            <Text style={styles.priceLabel}>Min:</Text>
            <Text style={styles.priceValue}>{formatCurrency(minPrice, 'EUR')}</Text>
          </View>
          <View style={styles.priceInfoRow}>
            <Text style={styles.priceLabel}>Max:</Text>
            <Text style={styles.priceValue}>{formatCurrency(maxPrice, 'EUR')}</Text>
          </View>
          {data.length > 0 && (
            <View style={styles.priceInfoRow}>
              <Text style={styles.priceLabel}>Aktuell:</Text>
              <Text style={[styles.priceValue, { color: chartColor }]}>
                {formatCurrency(data[data.length - 1].price, 'EUR')}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  rangeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  rangeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rangeButtonActive: {
    backgroundColor: Colors.primaryAccent,
    borderColor: Colors.primaryAccent,
  },
  rangeButtonText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  rangeButtonTextActive: {
    color: '#FFFFFF',
  },
  chartContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: 8,
    overflow: 'hidden',
  },
  priceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  priceInfoRow: {
    alignItems: 'center',
  },
  priceLabel: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: Typography.fontFamily,
    marginBottom: 4,
  },
  priceValue: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    marginTop: 12,
  },
  noDataText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
  },
});
