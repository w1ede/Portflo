/**
 * Edit Holding Screen - Wertpapier bearbeiten
 */

import React, { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';
import { holdingService } from '@/lib/supabaseDatabase';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { Holding } from '@/types';
import { formatCurrency } from '@/utils/format';
import { GradientButton } from '@/components/GradientButton';

export default function EditHoldingScreen() {
  const router = useRouter();
  const { holdingId } = useLocalSearchParams();
  const { portfolio, selectedHolding, loadPortfolio } = usePortfolioStore();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Finde das Holding
  const holding = selectedHolding || portfolio?.holdings.find(h => h.id === holdingId);

  const [symbol, setSymbol] = useState(holding?.symbol || '');
  const [name, setName] = useState(holding?.name || '');
  const [quantity, setQuantity] = useState(holding?.quantity.toString() || '');
  const [averagePrice, setAveragePrice] = useState(holding?.averagePrice.toString() || '');

  useEffect(() => {
    if (holding) {
      setSymbol(holding.symbol);
      setName(holding.name);
      setQuantity(holding.quantity.toString());
      setAveragePrice(holding.averagePrice.toString());
    }
  }, [holding]);

  if (!holding) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Wertpapier nicht gefunden</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Zurück</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleSave = async () => {
    // Validierung
    if (!symbol.trim()) {
      Alert.alert('Fehler', 'Bitte gib ein Symbol ein');
      return;
    }
    if (!name.trim()) {
      Alert.alert('Fehler', 'Bitte gib den Namen ein');
      return;
    }
    if (!quantity || parseFloat(quantity) <= 0) {
      Alert.alert('Fehler', 'Bitte gib eine gültige Menge ein');
      return;
    }
    if (!averagePrice || parseFloat(averagePrice) <= 0) {
      Alert.alert('Fehler', 'Bitte gib einen gültigen Preis ein');
      return;
    }

    setLoading(true);

    try {
      const updated = await holdingService.updateHolding(holding.id, {
        quantity: parseFloat(quantity),
        averagePrice: parseFloat(averagePrice),
      });

      if (!updated) {
        throw new Error('Fehler beim Aktualisieren');
      }

      // Lade Portfolio neu
      await loadPortfolio();

      Alert.alert('Erfolg', 'Wertpapier erfolgreich aktualisiert!', [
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

  const handleDelete = () => {
    Alert.alert(
      'Wertpapier löschen',
      `Möchtest du "${holding.symbol} - ${holding.name}" wirklich löschen?`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Löschen',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              const success = await holdingService.deleteHolding(holding.id);
              if (!success) {
                throw new Error('Fehler beim Löschen');
              }

              // Lade Portfolio neu
              await loadPortfolio();

              Alert.alert('Erfolg', 'Wertpapier erfolgreich gelöscht!', [
                {
                  text: 'OK',
                  onPress: () => router.back(),
                },
              ]);
            } catch (error: any) {
              Alert.alert('Fehler', error.message || 'Ein Fehler ist aufgetreten');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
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
          <Text style={styles.title}>Wertpapier bearbeiten</Text>
          <Text style={styles.subtitle}>{holding.symbol} - {holding.name}</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Symbol</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={symbol}
              editable={false}
            />
            <Text style={styles.hint}>Symbol kann nicht geändert werden</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={name}
              editable={false}
            />
            <Text style={styles.hint}>Name kann nicht geändert werden</Text>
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

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Aktueller Wert:</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(parseFloat(quantity || '0') * parseFloat(averagePrice || '0'), 'EUR')}
            </Text>
          </View>

          <GradientButton
            title="Speichern"
            onPress={handleSave}
            disabled={loading || deleting}
            loading={loading}
            style={[styles.button, styles.saveButton]}
          />

          <GradientButton
            title="Löschen"
            onPress={handleDelete}
            disabled={loading || deleting}
            loading={deleting}
            variant="danger"
            style={[styles.button, styles.deleteButton]}
          />

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={loading || deleting}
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    color: Colors.error,
    fontSize: 16,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  backButtonText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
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
  disabledInput: {
    opacity: 0.6,
    backgroundColor: Colors.background,
  },
  hint: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Typography.fontFamily,
    marginTop: Spacing.xs,
  },
  infoBox: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
  infoValue: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
  },
  button: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  saveButton: {
    // Gradient wird von GradientButton gehandhabt
  },
  deleteButton: {
    // Gradient wird von GradientButton gehandhabt, aber mit Rot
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

