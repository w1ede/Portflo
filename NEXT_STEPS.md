# Nächste Schritte für Portflo

## 🎯 Priorisierte Entwicklungs-Roadmap

### Phase 1: Datenbank & Datenpersistenz (Hoch priorisiert)

#### 1.1 Supabase Datenbank-Schema erstellen
- [ ] **Portfolio-Tabelle** erstellen
  - `id`, `user_id`, `name`, `created_at`
- [ ] **Holdings-Tabelle** erstellen
  - `id`, `portfolio_id`, `symbol`, `name`, `quantity`, `average_price`, `created_at`
- [ ] **Dividenden-Tabelle** erstellen
  - `id`, `holding_id`, `amount`, `date`, `currency`
- [ ] **Relations** zwischen Tabellen einrichten

#### 1.2 Supabase Integration für CRUD-Operationen
- [ ] Portfolio aus Supabase laden (statt Mock-Daten)
- [ ] Holdings aus Supabase laden
- [ ] Holdings hinzufügen/bearbeiten/löschen
- [ ] Portfolio-Daten in Supabase speichern

**Dateien zum Erstellen/Anpassen:**
- `lib/supabase.ts` - Erweitern mit Database-Funktionen
- `store/usePortfolioStore.ts` - Supabase-Calls integrieren
- `app/(tabs)/portfolio.tsx` - Add/Edit-Funktionalität

---

### Phase 2: Echte Finanz-Daten (Hoch priorisiert)

#### 2.1 Aktienpreise API integrieren
**Optionen:**
- **Alpha Vantage** (kostenlos, limitiert)
- **Yahoo Finance API** (kostenlos, inoffiziell)
- **Finnhub** (kostenloser Plan verfügbar)
- **Polygon.io** (kostenloser Plan)

- [ ] API-Client erstellen (`lib/financeApi.ts`)
- [ ] Aktuelle Preise abrufen
- [ ] Historische Preise für Charts
- [ ] Automatische Preis-Updates (z.B. alle 5 Minuten)

#### 2.2 Charts mit echten Daten
- [ ] Victory Native Charts vollständig implementieren
- [ ] Echte Preis-Daten in Charts anzeigen
- [ ] Verschiedene Zeiträume (1T, 1W, 1M, 1J, MAX)
- [ ] Interaktive Chart-Funktionen

**Dateien zum Erstellen/Anpassen:**
- `lib/financeApi.ts` - Neue Datei
- `components/PriceChart.tsx` - Victory Native vollständig implementieren
- `components/SparklineChart.tsx` - Echte Daten verwenden

---

### Phase 3: Portfolio-Management (Mittel priorisiert)

#### 3.1 Holdings hinzufügen/bearbeiten
- [ ] **"Holding hinzufügen"** Screen erstellen
  - Symbol-Suche (z.B. "AAPL")
  - Menge eingeben
  - Kaufpreis eingeben
  - Datum wählen
- [ ] **Holding bearbeiten** Funktionalität
- [ ] **Holding löschen** mit Bestätigung
- [ ] Validierung (Symbol existiert, positive Werte, etc.)

#### 3.2 Portfolio-Verwaltung
- [ ] Mehrere Portfolios unterstützen
- [ ] Portfolio umbenennen
- [ ] Portfolio löschen

**Dateien zum Erstellen:**
- `app/add-holding.tsx` - Neuer Screen
- `app/edit-holding.tsx` - Neuer Screen
- `components/SymbolSearch.tsx` - Symbol-Suche Komponente

---

### Phase 4: UI/UX Verbesserungen (Mittel priorisiert)

#### 4.1 Pull-to-Refresh
- [ ] Dashboard: Pull-to-Refresh für Preis-Updates
- [ ] Portfolio: Pull-to-Refresh

#### 4.2 Loading States
- [ ] Loading-Spinner beim Laden von Daten
- [ ] Skeleton Screens für besseres UX
- [ ] Error States (wenn API nicht erreichbar)

#### 4.3 Navigation Verbesserungen
- [ ] Header mit Aktualisieren-Button
- [ ] Swipe-Gesten für Navigation
- [ ] Besserer Übergang zwischen Screens

---

### Phase 5: Erweiterte Features (Niedrig priorisiert)

#### 5.1 News Integration
- [ ] Echte News-API integrieren (z.B. NewsAPI.org)
- [ ] News nach Symbol filtern
- [ ] News-Details Screen

#### 5.2 Benachrichtigungen
- [ ] Push Notifications für Dividenden
- [ ] Preis-Alerts (wenn Aktie um X% steigt/fällt)
- [ ] Expo Notifications einrichten

#### 5.3 Offline-Support
- [ ] Lokale Datenpersistenz (AsyncStorage/SQLite)
- [ ] Offline-Modus
- [ ] Daten-Synchronisation wenn wieder online

#### 5.4 Analytics & Insights
- [ ] Portfolio-Performance über Zeit
- [ ] Asset-Allocation Chart (Pie Chart)
- [ ] Dividenden-Kalender
- [ ] Steuer-Report (für Deutschland)

---

## 🚀 Quick Wins (Schnell umsetzbar)

### 1. Holdings hinzufügen (ohne API)
- Einfaches Formular zum manuellen Hinzufügen
- Daten werden in Supabase gespeichert
- **Zeitaufwand:** ~2-3 Stunden

### 2. Pull-to-Refresh
- Refresh-Funktionalität im Dashboard
- **Zeitaufwand:** ~30 Minuten

### 3. Loading States
- Spinner beim Laden
- **Zeitaufwand:** ~1 Stunde

### 4. Victory Native Charts vollständig
- Charts mit echten Daten (auch wenn Mock)
- **Zeitaufwand:** ~2-3 Stunden

---

## 📋 Empfohlene Reihenfolge

1. **Supabase Datenbank-Schema** (Grundlage für alles)
2. **Holdings hinzufügen/bearbeiten** (Kernfunktionalität)
3. **Aktienpreise API** (echte Daten)
4. **Charts verbessern** (besseres UX)
5. **Weitere Features** nach Bedarf

---

## 🔧 Technische Details

### Supabase Schema Beispiel

```sql
-- Portfolios
CREATE TABLE portfolios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Holdings
CREATE TABLE holdings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  quantity DECIMAL NOT NULL,
  average_price DECIMAL NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Dividenden
CREATE TABLE dividends (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  holding_id UUID REFERENCES holdings(id) ON DELETE CASCADE,
  amount DECIMAL NOT NULL,
  date DATE NOT NULL,
  currency TEXT DEFAULT 'EUR'
);
```

### API Integration Beispiel (Alpha Vantage)

```typescript
// lib/financeApi.ts
const API_KEY = 'your-key';
const BASE_URL = 'https://www.alphavantage.co/query';

export const getStockPrice = async (symbol: string) => {
  const response = await fetch(
    `${BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`
  );
  const data = await response.json();
  return parseFloat(data['Global Quote']['05. price']);
};
```

---

## 💡 Tipps

- **Starte klein:** Implementiere erst die Grundfunktionalität (Holdings hinzufügen)
- **Teste früh:** Teste jeden Schritt, bevor du weitermachst
- **Dokumentiere:** Halte deine API-Keys sicher und dokumentiere deine Entscheidungen
- **Iteriere:** Verbessere schrittweise, statt alles auf einmal zu machen

---

**Viel Erfolg! 🚀**

