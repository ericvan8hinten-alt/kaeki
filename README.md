# KÄKI

Die Community fürs große Geschäft: Fotos hochladen, nach Form (Bristol-Skala), Farbe, Geruch,
Konsistenz, Dicke und Design bewerten, kommentieren, Ranglisten und „Artwork des Tages“.

Testversion als Web-App für Freunde (React + Vite, Supabase, GitHub Pages).

## Einrichtung (einmalig)

1. **Datenbank:** Im Supabase-Dashboard → *SQL Editor* → Inhalt von `supabase/schema.sql` einfügen → *Run*.
   Der erste Einladungscode ist `KAEKI2026` (30 Registrierungen). Neue Codes:
   `insert into invite_codes (code, uses_left) values ('NEUERCODE', 20);`
2. **Auth-Einstellungen:** *Authentication → URL Configuration*
   - Site URL: `https://ericvan8hinten-alt.github.io/kaeki/`
   - Redirect URLs: `https://ericvan8hinten-alt.github.io/kaeki/**`
3. **Werte eintragen:** In `.env.production` die Project URL und den anon/publishable Key setzen.
4. **GitHub Pages:** Repository → *Settings → Pages → Source: GitHub Actions*.
   Jeder Push auf `main` veröffentlicht die App unter `https://ericvan8hinten-alt.github.io/kaeki/`.

## Einladungslink

`https://ericvan8hinten-alt.github.io/kaeki/?code=KAEKI2026` füllt den Code beim Registrieren automatisch aus.

## Moderation

Meldungen landen in der Tabelle `reports` (Supabase → *Table Editor*). Beiträge können dort in `posts`
gelöscht werden, Nutzer unter *Authentication → Users*.

## Lokal entwickeln

```bash
npm install
cp .env.production .env.local   # Werte eintragen
npm run dev
```
