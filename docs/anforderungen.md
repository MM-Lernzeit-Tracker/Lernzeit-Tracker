# Anforderungsliste – Lernzeit-Tracker

Stand: 03.12.2026 · Priorität nach MoSCoW (Muss, Soll, Kann)

## Funktionale Anforderungen

| Nr. | Anforderung | Bereich | Priorität | Status | Testfall |
| --- | --- | --- | --- | --- | --- |
| F1 | Registrierung mit Benutzername und Passwort, Anmeldung und Abmeldung | Basis | Muss | offen | TF-01 |
| F2 | Rollen Benutzer und Admin: Benutzer sehen und bearbeiten nur ihre eigenen Daten | Basis | Muss | offen | TF-02, TF-08 |
| F3 | Admin-Seite: Benutzerkonten einsehen und verwalten | Basis | Muss | offen | TF-02, TF-11 |
| F4 | Lernprojekte mit Titel und Termin anlegen, bearbeiten, löschen | Anwendungsfall 1 | Muss | offen | TF-03, TF-12 |
| F5 | Lernziele (z. B. je Lernfeld) zu einem Projekt anlegen, mit Priorität und Status | Anwendungsfall 1 | Muss | offen | TF-03 |
| F6 | Teilziele (Inhalte) mit geschätzten Stunden, Priorität und Status anlegen | Anwendungsfall 1 | Muss | offen | TF-03 |
| F7 | Nötige Lernstunden pro Woche bis zum Termin berechnen | Anwendungsfall 1 | Muss | offen | TF-04 |
| F8 | Stoppuhr an einem Teilziel starten und stoppen | Anwendungsfall 2 | Muss | offen | TF-05 |
| F9 | Laufende Stoppuhr bleibt beim Schließen der Anwendung erhalten | Anwendungsfall 2 | Muss | offen | TF-05 |
| F10 | Lernzeiten nachtragen, korrigieren und löschen, mit Notiz und Vermerk | Anwendungsfall 2 | Muss | offen | TF-06 |
| F11 | Übersicht mit Lernzeit je Tag, Woche und Projekt im Vergleich zum Ziel | Anwendungsfall 3 | Soll | offen | TF-07 |
| F12 | Hinweis bei Rückstand gegenüber dem Wochenbedarf | Anwendungsfall 3 | Soll | offen | TF-07 |
| F13 | Diagramme zur Lernzeit je Woche und Thema | Anwendungsfall 3 | Kann | – | – |
| F14 | Serien lernintensiver Tage | Anwendungsfall 3 | Kann | – | – |
| F15 | Export der Lernzeiten als CSV | Anwendungsfall 3 | Kann | – | – |
| F16 | Verlinkung des Rahmenlehrplans | Anwendungsfall 3 | Kann | – | – |
| F17 | Volltextsuche für Themenblöcke und einzelne Themen | Suche | Kann | – | – |

## Qualitätsanforderungen

| Nr. | Anforderung | Testmethode | Testfall |
| --- | --- | --- | --- |
| Q1 | Bedienbarkeit: Kernfunktionen ohne Anleitung in wenigen Klicks erreichbar | Praxis-Durchlauf mit typischen Nutzer-Szenarien | – |
| Q2 | Zuverlässigkeit: erfasste Lernzeiten gehen nicht verloren | Persistenz- und Neustart-Tests | TF-05, TF-09 |
| Q3 | Korrektheit: Zeitbedarfsberechnung liefert das erwartete Ergebnis | Äquivalenz- und Grenzwerttests | TF-04 |
| Q4 | Sicherheit: Zugriff nur über das Backend, Hashes, parametrisierte SQL, Rechteprüfung | Sicherheits- und Autorisierungstests | TF-01, TF-02, TF-08, TF-11 |
| Q5 | Wartbarkeit: Code getrennt und kommentiert | Code-Reviews, Linting | – |
| Q6 | Datensicherung: Backup und Wiederherstellung auf der VM | Backup- und Restore-Test | TF-10 |

## Änderungen

| Datum | Änderung | Grund |
| --- | --- | --- |
| 03.12.2026 | Anforderungen aus MS 1 übernommen, Testfälle zugeordnet | MS 3 |