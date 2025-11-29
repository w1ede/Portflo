# Portflo - Finanz-App

Eine moderne, plattformübergreifende React Native App für Portfolio-Tracking und Finanzübersicht.

## Features

- 📊 **Dashboard** - Übersicht über Depotwert, Dividenden und Neuigkeiten
- 💼 **Portfolio** - Detaillierte Ansicht aller Holdings
- 📈 **Charts** - Preis-Charts mit verschiedenen Zeiträumen
- 📰 **News** - Neuigkeiten zu deinen Aktien
- 🔐 **Authentifizierung** - Supabase-basierte Anmeldung
- 🌙 **Dark Theme** - Modernes, dunkles Finanz-UI-Design

## Technologie-Stack

- **React Native** mit Expo
- **TypeScript**
- **Supabase** für Auth und Daten
- **React Navigation** für Navigation
- **Victory Native** für Charts
- **Zustand** für State Management
- **NativeWind** (Tailwind CSS)

## Installation

```bash
npm install
```

## Starten

```bash
npx expo start
```

Dann wähle:
- `i` für iOS Simulator
- `a` für Android Emulator
- `w` für Web
- `d` für Desktop (mit Expo Dev Tools)

## Supabase Setup

Für die Authentifizierung benötigst du eine Supabase-Instanz:

1. Erstelle ein Projekt auf [supabase.com](https://supabase.com)
2. Erstelle eine `.env` Datei im Root-Verzeichnis:

```
EXPO_PUBLIC_SUPABASE_URL=deine-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=dein-supabase-anon-key
```

Oder füge die Werte in `app.json` unter `extra` hinzu:

```json
{
  "expo": {
    "extra": {
      "supabaseUrl": "deine-url",
      "supabaseAnonKey": "dein-key"
    }
  }
}
```

## Projektstruktur

```
├── app/                    # Screens (Expo Router)
│   ├── (tabs)/            # Tab-Navigation Screens
│   ├── auth.tsx           # Authentifizierung
│   ├── splash.tsx          # Splash Screen
│   └── holding-details.tsx # Wertpapier-Details
├── components/            # Wiederverwendbare Komponenten
│   ├── Card.tsx
│   ├── Betrag.tsx
│   ├── PriceChart.tsx
│   └── NewsCard.tsx
├── constants/             # Theme & Konfiguration
├── data/                  # Mock-Daten
├── lib/                   # Utilities (Supabase, etc.)
├── store/                 # Zustand Stores
├── types/                 # TypeScript Interfaces
└── utils/                 # Formatierungs-Hilfsfunktionen
```

## Design

### Farbschema

- **Primary Strong**: `#0D1B2A` - Hintergrund
- **Primary Accent**: `#1A73E8` - Highlights & Buttons
- **Text Primary**: `#E5EAF0` - Helle Schrift
- **Card Background**: `#1F2937` - Panels & Karten
- **Gain Green**: `#00C853` - Gewinne
- **Loss Red**: `#E53935` - Verluste

### Typografie

- **Schriftart**: Inter
- **Zahlen**: Tabular Numbers für konsistente Darstellung

## Entwicklung

Die App verwendet Mock-Daten für die Entwicklung. In einer Produktionsumgebung würden die Daten von einer API oder Supabase kommen.

### Mock-Modus

Ohne Supabase-Konfiguration funktioniert die App im Mock-Modus:
- Authentifizierung wird simuliert (jede E-Mail/Passwort-Kombination funktioniert)
- Alle Daten sind Mock-Daten aus `data/mockData.ts`
- Keine echte Datenbank-Verbindung erforderlich

### Features

✅ **Vollständig implementiert:**
- Splash Screen mit Animation
- Authentifizierung (Login/Registrierung)
- Dashboard mit Depotwert und Dividenden
- Portfolio-Übersicht
- Wertpapier-Details
- News-Ansicht
- Einstellungen
- Dark Theme
- Deutsche Lokalisierung

⚠️ **Placeholder/Entwicklungsstatus:**
- Charts verwenden vereinfachte Implementierungen (können mit Victory Native erweitert werden)
- News sind Mock-Daten
- Portfolio-Daten sind statisch

## Projektstruktur

```
├── app/                    # Screens (Expo Router)
│   ├── (tabs)/            # Tab-Navigation Screens
│   │   ├── dashboard.tsx  # Hauptübersicht
│   │   ├── portfolio.tsx  # Portfolio-Liste
│   │   ├── news.tsx       # Neuigkeiten
│   │   └── settings.tsx   # Einstellungen
│   ├── auth.tsx           # Authentifizierung
│   ├── splash.tsx         # Splash Screen
│   └── holding-details.tsx # Wertpapier-Details
├── components/            # Wiederverwendbare Komponenten
│   ├── Card.tsx          # Karten-Komponente
│   ├── Betrag.tsx        # Betrag mit +/− Färbung
│   ├── PriceChart.tsx    # Preis-Chart
│   ├── SparklineChart.tsx # Sparkline für Dashboard
│   └── NewsCard.tsx      # News-Karten
├── constants/             # Theme & Konfiguration
│   └── theme.ts          # Farben, Typografie, Spacing
├── data/                  # Mock-Daten
│   └── mockData.ts       # Portfolio, Holdings, News
├── lib/                   # Utilities
│   └── supabase.ts       # Supabase Client
├── store/                 # Zustand Stores
│   ├── useAuthStore.ts   # Authentifizierung
│   └── usePortfolioStore.ts # Portfolio-Daten
├── types/                 # TypeScript Interfaces
│   └── index.ts          # Type-Definitionen
└── utils/                 # Formatierungs-Hilfsfunktionen
    └── format.ts         # Deutsche Zahlen/Datums-Formatierung
```

## Nächste Schritte

1. **Supabase Setup**: Erstelle ein Supabase-Projekt und konfiguriere die Umgebungsvariablen
2. **Charts erweitern**: Implementiere vollständige Victory Native Charts
3. **API-Integration**: Verbinde die App mit einer echten Finanz-API
4. **Push Notifications**: Füge Benachrichtigungen für Dividenden hinzu
5. **Offline-Support**: Implementiere lokale Datenpersistenz

## Lizenz

MIT
