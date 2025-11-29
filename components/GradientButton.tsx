/**
 * Gradient Button Komponente im Stil von The Pioneer
 * Pill-shaped Button mit Lila-Gradient
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Typography, BorderRadius, Spacing } from '@/constants/theme';

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'primary' | 'secondary' | 'danger';
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  disabled = false,
  loading = false,
  style,
  textStyle,
  variant = 'primary',
}) => {
  // Lila Gradient-Farben im Stil von The Pioneer
  const gradientColors = variant === 'primary' 
    ? ['#7C3AED', '#A855F7'] // Dunkleres Lila zu hellerem Lila
    : variant === 'danger'
    ? ['#DC2626', '#EF4444'] // Rot für Delete-Buttons
    : ['#E5E7EB', '#F3F4F6']; // Grau für Secondary

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[styles.container, disabled && styles.disabled, style]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={[styles.text, variant === 'secondary' && styles.secondaryText, textStyle]}>
            {title.toUpperCase()}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  gradient: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
    letterSpacing: 0.5,
  },
  secondaryText: {
    color: '#111827',
  },
  disabled: {
    opacity: 0.6,
  },
});

