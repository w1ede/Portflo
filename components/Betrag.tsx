/**
 * Betrags-Komponente mit automatischer +/− Färbung
 */

import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import { Colors, Typography } from '@/constants/theme';
import { formatCurrency, formatPercent } from '@/utils/format';

interface BetragProps {
  value: number;
  showPercent?: boolean;
  currency?: string;
  style?: TextStyle;
  size?: 'small' | 'medium' | 'large';
}

export const Betrag: React.FC<BetragProps> = ({
  value,
  showPercent = false,
  currency = 'EUR',
  style,
  size = 'medium',
}) => {
  const isPositive = value >= 0;
  const color = isPositive ? Colors.gainGreen : Colors.lossRed;
  
  const fontSize = size === 'small' ? 14 : size === 'large' ? 24 : 16;
  
  const formattedValue = showPercent
    ? formatPercent(value)
    : formatCurrency(value, currency);

  return (
    <Text
      style={[
        styles.text,
        { color, fontSize },
        Typography.tabularNumbers,
        style,
      ]}
    >
      {formattedValue}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: Typography.fontFamily,
    fontWeight: '600',
  },
});

