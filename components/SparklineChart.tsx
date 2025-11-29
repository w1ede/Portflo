/**
 * Sparkline Chart für kleine Charts (z.B. im Dashboard)
 * Verwendet Victory Native für bessere Performance
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { VictoryChart, VictoryArea, VictoryLine } from 'victory-native';
import { Colors } from '@/constants/theme';
import { PriceData } from '@/types';

interface SparklineChartProps {
  data: PriceData[];
  height?: number;
  color?: string;
}

export const SparklineChart: React.FC<SparklineChartProps> = ({
  data,
  height = 40,
  color = Colors.primaryAccent,
}) => {
  if (!data || data.length === 0) {
    return <View style={[styles.container, { height }]} />;
  }

  // Transformiere Daten für Victory
  const chartData = data.map((point, index) => ({
    x: index,
    y: point.price,
  }));

  const prices = data.map(d => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const padding = (maxPrice - minPrice) * 0.1;

  return (
    <View style={[styles.container, { height }]}>
      <VictoryChart
        height={height}
        padding={0}
        domain={{ 
          y: [Math.max(0, minPrice - padding), maxPrice + padding],
          x: [0, Math.max(0, chartData.length - 1)]
        }}
      >
        <VictoryArea
          data={chartData}
          style={{
            data: {
              fill: color,
              fillOpacity: 0.2,
            },
          }}
          interpolation="monotoneX"
        />
        <VictoryLine
          data={chartData}
          style={{
            data: {
              stroke: color,
              strokeWidth: 1.5,
            },
          }}
          interpolation="monotoneX"
        />
      </VictoryChart>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
});
