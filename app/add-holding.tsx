/**
 * Add Holding Screen - Neues Wertpapier hinzufügen
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';
import { holdingService, portfolioService } from '@/lib/supabaseDatabase';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { formatCurrency } from '@/utils/format';
import { GradientButton } from '@/components/GradientButton';

export default function AddHoldingScreen() {
  const router = useRouter();
  const { portfolio, setPortfolio } = usePortfolioStore();
  const [loading, setLoading] = useState(false);

  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [averagePrice, setAveragePrice] = useState('');

  const handleAdd = async () => {
    // Validierung
    if (!symbol.trim()) {
      Alert.alert('Fehler', 'Bitte gib ein Symbol ein (z.B. AAPL)');
      return;
    }
    if (!name.trim()) {
      Alert.alert('Fehler', 'Bitte gib den Namen des Wertpapiers ein');
      return;
    }
    if (!quantity || parseFloat(quantity) <= 0) {
      Alert.alert('Fehler', 'Bitte gib eine gültige Menge ein');
      return;
    }
    if (!averagePrice || parseFloat(averagePrice) <= 0) {
      Alert.alert('Fehler', 'Bitte gib einen gültigen Durchschnittspreis ein');
      return;
    }

    setLoading(true);

    try {
      // Stelle sicher, dass ein Portfolio existiert
      let portfolioId = portfolio?.id;
      
      // Prüfe ob es eine gültige UUID ist (Mock-Daten haben IDs wie "1", "2", etc.)
      const isUUID = portfolioId ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(portfolioId) : false;
      
      if (!portfolioId || !isUUID) {
        // Erstelle ein neues Portfolio
        const newPortfolio = await portfolioService.createPortfolio();
        if (!newPortfolio) {
          throw new Error('Fehler beim Erstellen des Portfolios');
        }
        portfolioId = newPortfolio.id;
        setPortfolio(newPortfolio);
      }

      // Erstelle das Holding
      const newHolding = await holdingService.createHolding(
        portfolioId,
        symbol.toUpperCase().trim(),
        name.trim(),
        parseFloat(quantity),
        parseFloat(averagePrice)
      );

      if (!newHolding) {
        throw new Error('Fehler beim Hinzufügen des Wertpapiers');
      }

      // Lade das Portfolio neu, um das neue Holding zu sehen
      // Verwende loadPortfolio statt getPortfolio, um sicherzustellen, dass alles korrekt geladen wird
      const { loadPortfolio } = usePortfolioStore.getState();
      await loadPortfolio();

      Alert.alert('Erfolg', 'Wertpapier erfolgreich hinzugefügt!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Fehler', error.message || 'Ein Fehler ist aufgetreten');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Wertpapier hinzufügen</Text>
          <Text style={styles.subtitle}>
            Füge ein neues Wertpapier zu deinem Portfolio hinzu
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Symbol *</Text>
            <TextInput
              style={styles.input}
              placeholder="z.B. AAPL, MSFT, TSLA"
              placeholderTextColor={Colors.textSecondary}
              value={symbol}
              onChangeText={(text) => {
                setSymbol(text.toUpperCase());
              }}
              autoCapitalize="characters"
              autoComplete="off"
            />
            <Text style={styles.hint}>Das Ticker-Symbol der Aktie</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="z.B. Apple Inc."
              placeholderTextColor={Colors.textSecondary}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <Text style={styles.hint}>Vollständiger Name des Unternehmens</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Menge *</Text>
            <TextInput
              style={styles.input}
              placeholder="z.B. 10"
              placeholderTextColor={Colors.textSecondary}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
            />
            <Text style={styles.hint}>Anzahl der Aktien</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Durchschnittspreis *</Text>
            <TextInput
              style={styles.input}
              placeholder="z.B. 150.00"
              placeholderTextColor={Colors.textSecondary}
              value={averagePrice}
              onChangeText={setAveragePrice}
              keyboardType="decimal-pad"
            />
            <Text style={styles.hint}>Kaufpreis pro Aktie in EUR</Text>
          </View>

          <GradientButton
            title="Hinzufügen"
            onPress={handleAdd}
            disabled={loading}
            loading={loading}
            style={styles.button}
          />

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Abbrechen</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: Typography.fontFamily,
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Typography.fontFamily,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  hint: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Typography.fontFamily,
    marginTop: Spacing.xs,
  },
  button: {
    backgroundColor: Colors.primaryAccent,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  cancelButton: {
    marginTop: Spacing.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: Typography.fontFamily,
  },
});

