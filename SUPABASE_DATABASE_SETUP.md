# Supabase Datenbank Setup für Portflo

## Schritt 1: SQL Schema in Supabase ausführen

1. **Gehe zu deinem Supabase-Projekt**
2. **Klicke auf "SQL Editor"** in der linken Sidebar
3. **Klicke auf "New query"**
4. **Kopiere den gesamten Inhalt** aus `supabase/schema.sql`
5. **Füge ihn in den SQL Editor ein**
6. **Klicke auf "Run"** (oder drücke Ctrl+Enter)

Das erstellt:
- ✅ `portfolios` Tabelle
- ✅ `holdings` Tabelle
- ✅ `dividends` Tabelle
- ✅ Row Level Security (RLS) Policies
- ✅ Indexes für Performance
- ✅ Trigger für automatisches `updated_at`

## Schritt 2: Überprüfen

Nach dem Ausführen solltest du sehen:

1. **In der "Table Editor"** sollten 3 neue Tabellen erscheinen:
   - `portfolios`
   - `holdings`
   - `dividends`

2. **In "Authentication" → "Policies"** sollten die RLS Policies sichtbar sein

## Schritt 3: Testen

1. **Starte die App neu:**
   ```bash
   npx expo start --clear
   ```

2. **Melde dich an** (falls noch nicht geschehen)

3. **Gehe zum Portfolio Tab**

4. **Klicke auf den "+" Button** (oben rechts)

5. **Füge ein Wertpapier hinzu:**
   - Symbol: z.B. `AAPL`
   - Name: z.B. `Apple Inc.`
   - Menge: z.B. `10`
   - Durchschnittspreis: z.B. `150.00`

6. **Das Wertpapier sollte jetzt in deinem Portfolio erscheinen!**

## Troubleshooting

### "permission denied for table portfolios"
- **Problem:** RLS Policies sind nicht korrekt eingerichtet
- **Lösung:** Führe das SQL Schema nochmal aus und prüfe, ob alle Policies erstellt wurden

### "relation does not exist"
- **Problem:** Tabellen wurden nicht erstellt
- **Lösung:** Prüfe im SQL Editor, ob es Fehler gab. Führe das Schema nochmal aus.

### "new row violates row-level security policy"
- **Problem:** User-ID stimmt nicht überein
- **Lösung:** Stelle sicher, dass du eingeloggt bist und die User-ID korrekt ist

### Daten werden nicht geladen
- **Problem:** Portfolio existiert noch nicht
- **Lösung:** Beim ersten Hinzufügen eines Wertpapiers wird automatisch ein Portfolio erstellt

## Nächste Schritte

Nach dem Setup kannst du:
- ✅ Wertpapiere hinzufügen
- ✅ Portfolio ansehen
- ✅ Daten werden in Supabase gespeichert
- ✅ Daten sind benutzer-spezifisch (jeder User sieht nur seine eigenen Daten)

## Manuelle Datenbank-Überprüfung

Du kannst deine Daten auch direkt in Supabase prüfen:

1. **Gehe zu "Table Editor"**
2. **Wähle die Tabelle** (z.B. `holdings`)
3. **Du solltest deine hinzugefügten Wertpapiere sehen**

---

**Fertig! 🎉** Deine App ist jetzt mit Supabase verbunden und speichert echte Daten!

