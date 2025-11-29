# Supabase Setup für Portflo

## 1. Supabase-Credentials finden

Nachdem du dich bei [supabase.com](https://supabase.com) angemeldet hast:

1. **Gehe zu deinem Projekt** (oder erstelle ein neues)
2. **Klicke auf "Settings" (⚙️)** in der linken Sidebar
3. **Gehe zu "API"** im Settings-Menü
4. Dort findest du:
   - **Project URL** - Das ist deine `EXPO_PUBLIC_SUPABASE_URL`
   - **anon/public key** - Das ist deine `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## 2. Credentials in der App konfigurieren

Du hast **zwei Optionen**:

### Option A: Über .env Datei (empfohlen)

1. Erstelle eine `.env` Datei im Root-Verzeichnis deines Projekts
2. Füge folgende Zeilen hinzu:

```
EXPO_PUBLIC_SUPABASE_URL=https://dein-projekt-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=dein-anon-key-hier
```

**Wichtig:** Die `.env` Datei ist bereits in `.gitignore` und wird nicht ins Repository committed.

### Option B: Über app.json

Füge die Credentials direkt in `app.json` hinzu:

```json
{
  "expo": {
    "extra": {
      "supabaseUrl": "https://dein-projekt-id.supabase.co",
      "supabaseAnonKey": "dein-anon-key-hier"
    }
  }
}
```

## 3. App neu starten

Nach dem Hinzufügen der Credentials:

```bash
# Stoppe den Expo-Server (Ctrl+C)
# Starte ihn neu
npx expo start --clear
```

## 4. Supabase Auth einrichten

Damit die Authentifizierung funktioniert, musst du in Supabase:

1. **Gehe zu "Authentication"** in der Sidebar
2. **Gehe zu "Providers"** und aktiviere "Email" (sollte standardmäßig aktiviert sein)
3. **Wichtig - Email-Bestätigung:**
   - Standardmäßig ist "Confirm email" aktiviert
   - Das bedeutet: Nach der Registrierung musst du deine E-Mail bestätigen
   - **Für Development kannst du das deaktivieren:**
     - Gehe zu "Authentication" → "Settings"
     - Deaktiviere "Enable email confirmations"
     - Dann kannst du dich sofort nach der Registrierung anmelden
4. Optional: Konfiguriere Email-Templates für Registrierung/Passwort-Reset

## 5. Anmeldung in der App

### Schritt-für-Schritt:

1. **App neu starten** (damit .env geladen wird):

   ```bash
   npx expo start --clear
   ```

2. **Registrieren:**

   - App öffnen → Splash Screen → Auth Screen
   - Auf "Noch kein Konto? Registrieren" klicken
   - E-Mail und Passwort eingeben
   - "Konto erstellen" klicken
   - **Wichtig:** Wenn Email-Bestätigung aktiviert ist, musst du zuerst deine E-Mail bestätigen!

3. **E-Mail bestätigen:**

   - Postfach prüfen
   - Bestätigungslink klicken
   - Zur App zurückkehren

4. **Anmelden:**
   - E-Mail und Passwort eingeben
   - "Anmelden" klicken
   - Du wirst zum Dashboard weitergeleitet ✅

### Tipp für Development:

Falls du Email-Bestätigung deaktiviert hast, kannst du dich sofort nach der Registrierung anmelden!

## Troubleshooting

- **"Invalid API key"**: Überprüfe, ob du den `anon` Key (nicht den `service_role` Key) verwendest
- **"Network request failed"**: Überprüfe, ob die URL korrekt ist (muss mit `https://` beginnen)
- **App startet nicht neu**: Führe `npx expo start --clear` aus, um den Cache zu löschen
