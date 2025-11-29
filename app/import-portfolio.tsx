/**
 * Import Portfolio Screen - PDF/CSV Import für Depots
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { useRouter } from 'expo-router';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';
import { Card } from '@/components/Card';
import { parsePDF, parseCSVFormat, ParsedHolding, detectBroker } from '@/lib/pdfParsers';
import { holdingService, portfolioService } from '@/lib/supabaseDatabase';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { formatCurrency } from '@/utils/format';
import { GradientButton } from '@/components/GradientButton';

export default function ImportPortfolioScreen() {
  const router = useRouter();
  const { portfolio, setPortfolio, loadPortfolio } = usePortfolioStore();
  const [loading, setLoading] = useState(false);
  const [parsedHoldings, setParsedHoldings] = useState<ParsedHolding[]>([]);
  const [broker, setBroker] = useState<string>('');

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'text/csv', 'text/plain'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      setLoading(true);
      setParsedHoldings([]);
      setBroker('');

      // Lade Datei-Inhalt
      const fileUri = result.assets[0].uri;
      let fileContent = '';

      if (result.assets[0].mimeType === 'application/pdf') {
        // PDF-Dateien müssen anders behandelt werden
        // Für eine vollständige Implementierung würde man eine PDF-Parsing-Bibliothek benötigen
        Alert.alert(
          'PDF-Import',
          'PDF-Parsing erfordert eine spezielle Bibliothek. Bitte verwende die manuelle Eingabe oder konvertiere die PDF zu CSV.\n\nFormat: Symbol,Name,Quantity,Price',
          [
            {
              text: 'CSV-Format verwenden',
              onPress: () => {
                // Öffne manuelle Eingabe
                setShowManualInput(true);
              },
            },
            { text: 'Abbrechen', style: 'cancel' },
          ]
        );
        setLoading(false);
        return;
      } else {
        // CSV/Text-Datei
        fileContent = await FileSystem.readAsStringAsync(fileUri);
      }

      // Parse Datei
      const detectedBroker = detectBroker(fileContent);
      setBroker(detectedBroker);

      let holdings: ParsedHolding[] = [];
      
      if (fileContent.includes(',')) {
        // CSV-Format
        holdings = parseCSVFormat(fileContent);
      } else {
        // PDF-Text (falls bereits extrahiert)
        holdings = parsePDF(fileContent, 'auto');
      }

      if (holdings.length === 0) {
        Alert.alert(
          'Keine Daten gefunden',
          'Die Datei konnte nicht geparst werden. Bitte verwende das CSV-Format:\n\nSymbol,Name,Quantity,Price\nAAPL,Apple Inc.,10,150.00'
        );
        setLoading(false);
        return;
      }

      setParsedHoldings(holdings);
    } catch (error: any) {
      Alert.alert('Fehler', error.message || 'Fehler beim Laden der Datei');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (parsedHoldings.length === 0) {
      Alert.alert('Fehler', 'Keine Wertpapiere zum Importieren gefunden');
      return;
    }

    setLoading(true);

    try {
      // Stelle sicher, dass ein Portfolio existiert
      let portfolioId = portfolio?.id;
      const isUUID = portfolioId ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(portfolioId) : false;

      if (!portfolioId || !isUUID) {
        const newPortfolio = await portfolioService.createPortfolio();
        if (!newPortfolio) {
          throw new Error('Fehler beim Erstellen des Portfolios');
        }
        portfolioId = newPortfolio.id;
        setPortfolio(newPortfolio);
      }

      // Importiere alle Holdings
      let successCount = 0;
      let errorCount = 0;

      for (const holding of parsedHoldings) {
        try {
          const result = await holdingService.createHolding(
            portfolioId!,
            holding.symbol,
            holding.name,
            holding.quantity,
            holding.averagePrice
          );
          if (result) {
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error) {
          console.error('Error importing holding:', error);
          errorCount++;
        }
      }

      // Lade Portfolio neu
      await loadPortfolio();

      Alert.alert(
        'Import abgeschlossen',
        `${successCount} Wertpapier(e) erfolgreich importiert${errorCount > 0 ? `\n${errorCount} Fehler` : ''}`,
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Fehler', error.message || 'Fehler beim Importieren');
    } finally {
      setLoading(false);
    }
  };

  const [showManualInput, setShowManualInput] = useState(false);
  const [manualInput, setManualInput] = useState('');

  const handleManualImport = () => {
    if (!manualInput.trim()) {
      Alert.alert('Fehler', 'Bitte gib Daten ein');
      return;
    }

    const holdings = parseCSVFormat(manualInput);
    if (holdings.length === 0) {
      Alert.alert('Fehler', 'Keine gültigen Daten gefunden. Format: Symbol,Name,Quantity,Price');
      return;
    }

    setParsedHoldings(holdings);
    setShowManualInput(false);
  };

  const renderHolding = ({ item }: { item: ParsedHolding }) => (
    <Card style={styles.holdingCard}>
      <View style={styles.holdingRow}>
        <View style={styles.holdingInfo}>
          <Text style={styles.symbol}>{item.symbol}</Text>
          <Text style={styles.name}>{item.name}</Text>
        </View>
        <View style={styles.holdingValues}>
          <Text style={styles.quantity}>{item.quantity} Stück</Text>
          <Text style={styles.price}>{formatCurrency(item.averagePrice, item.currency || 'EUR')}</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Portfolio importieren</Text>
          <Text style={styles.subtitle}>
            Importiere dein Depot von Trade Republic, Scalable Capital oder Comdirect
          </Text>
        </View>

        {!showManualInput ? (
          <>
            <View style={styles.importOptions}>
              <TouchableOpacity
                style={[styles.importButton, loading && styles.buttonDisabled]}
                onPress={pickDocument}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.textPrimary} />
                ) : (
                  <>
                    <Text style={styles.buttonText}>📄 Datei auswählen</Text>
                    <Text style={styles.buttonSubtext}>PDF oder CSV</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.manualButton}
                onPress={() => setShowManualInput(true)}
                disabled={loading}
              >
                <Text style={styles.manualButtonText}>✏️ Manuell eingeben</Text>
                <Text style={styles.buttonSubtext}>CSV-Format</Text>
              </TouchableOpacity>
            </View>

            {broker && (
              <View style={styles.brokerInfo}>
                <Text style={styles.brokerText}>Erkannt: {broker}</Text>
              </View>
            )}

            {parsedHoldings.length > 0 && (
              <>
                <View style={styles.previewSection}>
                  <Text style={styles.previewTitle}>
                    Vorschau ({parsedHoldings.length} Wertpapier(e))
                  </Text>
                  <FlatList
                    data={parsedHoldings}
                    renderItem={renderHolding}
                    keyExtractor={(item, index) => `${item.symbol}-${index}`}
                    scrollEnabled={false}
                  />
                </View>

                <GradientButton
                  title="Importieren"
                  onPress={handleImport}
                  disabled={loading}
                  loading={loading}
                  style={[styles.importButton, styles.confirmButton]}
                />
              </>
            )}

            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>📋 Unterstützte Formate:</Text>
              <Text style={styles.infoText}>
                • CSV: Symbol,Name,Quantity,Price{'\n'}
                • Trade Republic PDF (in Entwicklung){'\n'}
                • Scalable Capital PDF (in Entwicklung){'\n'}
                • Comdirect PDF (in Entwicklung)
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.manualInputContainer}>
            <Text style={styles.manualInputTitle}>Manuelle Eingabe (CSV-Format)</Text>
            <Text style={styles.manualInputHint}>
              Format: Symbol,Name,Quantity,Price{'\n'}
              Beispiel:{'\n'}
              AAPL,Apple Inc.,10,150.00{'\n'}
              MSFT,Microsoft Corporation,5,300.00
            </Text>
            <View style={styles.textInputContainer}>
              <TextInput
                style={styles.textInput}
                multiline
                numberOfLines={10}
                onChangeText={setManualInput}
                value={manualInput}
                placeholder="AAPL,Apple Inc.,10,150.00&#10;MSFT,Microsoft Corporation,5,300.00"
                placeholderTextColor={Colors.textSecondary}
              />
            </View>
            <View style={styles.manualButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowManualInput(false);
                  setManualInput('');
                }}
              >
                <Text style={styles.cancelButtonText}>Abbrechen</Text>
              </TouchableOpacity>
              <GradientButton
                title="Importieren"
                onPress={handleManualImport}
                style={styles.confirmButton}
              />
            </View>
          </View>
        )}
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
  importOptions: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  importButton: {
    backgroundColor: Colors.primaryAccent,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  confirmButton: {
    marginTop: Spacing.md,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  buttonSubtext: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Typography.fontFamily,
    marginTop: Spacing.xs,
  },
  manualButton: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  manualButtonText: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  brokerInfo: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  brokerText: {
    color: Colors.primaryAccent,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    fontWeight: '600',
  },
  previewSection: {
    marginTop: Spacing.lg,
  },
  previewTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.md,
  },
  holdingCard: {
    marginBottom: Spacing.sm,
  },
  holdingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  holdingInfo: {
    flex: 1,
  },
  symbol: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Typography.fontFamily,
    marginBottom: 4,
  },
  name: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
  },
  holdingValues: {
    alignItems: 'flex-end',
  },
  quantity: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    marginBottom: 4,
  },
  price: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  infoBox: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.lg,
  },
  infoTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.sm,
  },
  infoText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    lineHeight: 20,
  },
  manualInputContainer: {
    marginTop: Spacing.md,
  },
  manualInputTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.sm,
  },
  manualInputHint: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  textInputContainer: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 200,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  textInput: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    textAlignVertical: 'top',
  },
  manualButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
});

