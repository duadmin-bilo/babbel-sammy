# Sammys App – Plan

Eine offline-fähige Kommunikations-App, die getippten Text per Sprachausgabe vorliest, mit Templates, Kategorien und Profilen. Vollständig im Browser, ohne Backend.

## Tech-Stack

- TanStack Start (React) + Tailwind, bereits vorhanden
- Web Speech API (`SpeechSynthesis`) für Text-to-Speech – offline, kostenlos
- IndexedDB via `idb-keyval` für Templates/Kategorien/Profile/Einstellungen
- PWA via `vite-plugin-pwa` (Manifest + Service Worker, mit Hinweis dass installierbar nur in Published-Version voll funktioniert)
- Material You-inspirierte Tokens in `src/styles.css` (warme Pastell-Lila Palette: `#fef7ff`, `#6750a4`, `#eaddff`, `#1d1b20`)

## Screens / Routen

```
/                  → Sprech-Screen (Hauptansicht)
/templates         → Templates verwalten (Kategorien + Bausteine)
/profiles          → Profile verwalten
/settings          → Stimme, Geschwindigkeit, Tonlage, etc.
```

### 1. Sprech-Screen (`/`)

- Vollbild-Textarea, große Schrift, automatischer Fokus
- Großer "Sprechen"-Button (Floating Action Button, Material You)
- "Stopp"-Button während Wiedergabe
- "Alle löschen"-Button (Icon + Bestätigung optional)
- Schnellzugriff auf Templates: horizontale scrollbare Chips nach aktiver Kategorie, Tap → Text wird eingefügt oder direkt vorgelesen (Einstellung)
- Kategorie-Tabs/Dropdown oben
- Profil-Indikator oben rechts mit Schnellwechsel

### 2. Templates (`/templates`)

- Liste der Kategorien (erstellen / umbenennen / löschen, mit Icon + Farbe)
- Templates pro Kategorie: Titel + Text, Drag-to-reorder
- Hinzufügen via FAB, Bearbeiten via Tap, Löschen via Swipe/Menü
- Seed-Daten beim ersten Start (Begrüßung, Notfall, Alltag, Bedürfnisse)

### 3. Profile (`/profiles`)

- Mehrere Profile (z. B. "Standard", "Arbeit", "Familie")
- Pro Profil: Name, Stimmen-Einstellungen, eigene Template-Auswahl/Kategorien
- Aktives Profil wechseln, neues erstellen, duplizieren, löschen
- Standardprofil beim ersten Start

### 4. Einstellungen (`/settings`)

- Stimme (Dropdown der via `speechSynthesis.getVoices()` verfügbaren Stimmen, gefiltert nach Sprache)
- Sprache (de-DE Default, weitere wählbar)
- Geschwindigkeit (Slider 0.5–2.0)
- Tonlage/Pitch (Slider 0–2)
- Lautstärke (Slider 0–1)
- Verhalten: Template-Tap → einfügen vs. sofort sprechen
- Dark Mode Toggle

## Datenmodell (lokal, IndexedDB)

```ts
Profile { id, name, voiceURI, lang, rate, pitch, volume, createdAt }
Category { id, profileId, name, icon, color, order }
Template { id, categoryId, title, text, order }
Settings { activeProfileId, theme, templateTapBehavior }
```

Eine kleine `db.ts`-Schicht mit Hooks (`useProfiles`, `useTemplates`, `useCategories`, `useSettings`) bündelt Lesen/Schreiben + React-State-Sync.

## TTS-Service

- `src/lib/tts.ts`: `speak(text, profile)`, `stop()`, `getVoices()`, `isSpeaking`
- Behandelt das bekannte Chrome-Problem mit `getVoices()` (async via `voiceschanged`-Event)
- React-Hook `useSpeech()` für Komponentenintegration

## Material You Styling

- `src/styles.css` aktualisieren: Primary `oklch` aus `#6750a4`, Surface `#fef7ff`, Secondary Container `#eaddff`, On-Surface `#1d1b20`
- Großzügige Border-Radien (`--radius: 1.25rem`), warme Schatten
- Roboto/Inter als Body, größere Touch-Targets (min. 48px)
- Dark Mode mit korrespondierender Material You Dark Palette

## PWA

- `vite-plugin-pwa` mit Hinweisen aus den PWA-Richtlinien (NetworkFirst für HTML, devOptions disabled, Guard gegen iframe-Registrierung)
- Manifest: Name, Icons (192/512), `display: standalone`, Theme Color = Primary
- Hinweis an Nutzer: Installation/Offline funktioniert in der veröffentlichten Version, nicht im Lovable-Editor-Preview

## Umsetzungsschritte

1. Material You Design-Tokens in `src/styles.css` setzen + Dark Mode
2. `idb-keyval` installieren, `src/lib/db.ts` + Hooks + Seed-Daten
3. `src/lib/tts.ts` + `useSpeech` Hook
4. Layout mit Bottom-Navigation (Sprechen / Templates / Profile / Einstellungen) in `__root.tsx`
5. Routen + Komponenten je Screen
6. PWA-Plugin + Manifest + Icons
7. QA: Stimmen laden, offline testen, mobile Viewport

## Hinweise

- Web Speech API-Qualität hängt vom Betriebssystem ab (iOS/Android/Windows haben unterschiedliche Stimmen) – das wird transparent in den Einstellungen erklärt
- Alle Daten bleiben lokal – kein Login, kein Backend, keine Cloud
