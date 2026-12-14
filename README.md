# Lernzeit-Tracker

Webanwendung, mit der Lernende ihre Lernprojekte in Lernziele und Teilziele gliedern,
ihre Lernzeit per Stoppuhr erfassen und sehen, wie viele Stunden pro Woche sie
bis zum Termin noch brauchen.

Schulprojekt im Lernfeld 10–12 (AE-Vertiefung) · Team M&M: Maximilian Heym, Martin Lindner

## Technik
- Frontend: HTML, CSS (Pico CSS), JavaScript (ES-Module)
- Backend: Node.js mit Express *(folgt)*
- Datenbank: PostgreSQL *(folgt)*

## Ordnerstruktur
```
public/     Frontend (Seiten, shared/ mit CSS und gemeinsamen Skripten)
docs/       Projektdokumente (Anforderungen, Review-Checkliste …)
db/         SQL-Skripte (folgt)
```

## Voraussetzungen
- Git
- Node.js (LTS, enthält npm) – prüfen mit `node -v` und `npm -v`
- VS Code mit der Erweiterung Live Server

## Lokal starten
1. Repository klonen
2. `npm install`
3. In VS Code mit Live Server starten (Startordner ist `public/`)

## Codequalität
- Vor jedem Push: `npx eslint .` muss 0 Fehler melden
- Reviews anhand von `docs/review-checkliste.md`
- Bezeichner auf Englisch, Oberfläche auf Deutsch; Klassen in PascalCase,
  Variablen/Methoden in camelCase, CSS-Klassen und IDs in kebab-case