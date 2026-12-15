# Bugliste – Lernzeit-Tracker

Erfasst werden Fehler, die beim Ausführen oder Testen der Anwendung aufgetreten sind.
Neue Einträge werden unten mit fortlaufender ID ergänzt.

**Schweregrad:** kritisch = Anwendung nicht nutzbar · hoch = Funktion fällt aus · mittel = Funktion fehlerhaft, Umgehung möglich · gering = optisch bzw. Komfort
**Status:** offen · in Arbeit · behoben · getestet

| ID | Datum | Gefunden von | Bereich | Beschreibung | Erwartet / Tatsächlich | Schweregrad | Bezug | Status | Behebung |
|---|---|---|---|---|---|---|---|---|---|
| BUG-01 | 09.12.2026 | Martin | ESLint | ESLint bricht mit Fehler einer React-Regel ab | 0 Fehler / Absturz | mittel | – | behoben | veraltete Konfiguration im lokalen Ordner; Repository neu geklont |
| BUG-02 | 10.12.2026 | Maximilian | Projekt-Dialog | Dialog lässt sich nach dem ersten Anlegen nicht mehr öffnen | Dialog öffnet erneut / Dialog fehlt auf der Seite | hoch | F4 | behoben | `projectDialog.remove()` durch `projectDialog.close()` ersetzt |
| BUG-03 | 10.12.2026 | Maximilian | Projekt anlegen | `TypeError` beim Einfügen der Projektkarte | Karte erscheint / Fehler in der Konsole | hoch | F4 | behoben | `appendChild(project)` durch `appendChild(project.element)` ersetzt |
| BUG-04 | 10.12.2026 | Maximilian | Projekt bearbeiten | Deadline wird nach dem Bearbeiten unformatiert angezeigt | „fällig am 20.12.2026“ / „2026-12-20“ | gering | F4, TF-12 | behoben | in `editProject` dieselbe Formatierung (`toLocaleDateString`) wie beim Anlegen |
| BUG-05 | 10.12.2026 | Maximilian | Dialoge | Nach Schließen per Escape bleiben alte Werte im Formular | leeres Formular / Werte des zuletzt bearbeiteten Eintrags | mittel | F4, F5 | behoben | `close`-Listener mit `form.reset()` an beiden Dialogen |
| BUG-06 | 10.12.2026 | Maximilian | Projekt bearbeiten | Bearbeiten legt ein neues Projekt an, statt das bestehende zu ändern | Projekt geändert / zusätzliches Projekt | hoch | F4, TF-12 | behoben | `editingProject` im Callback setzen; Klassenmethode `editProject` statt Seitenfunktion aufrufen |
| BUG-07 | 10.12.2026 | Maximilian | Themen-Dialog | Schließen des Themen-Dialogs leert das Projekt-Formular | Themen-Formular geleert / falsches Formular geleert | gering | F5 | behoben | `close`-Listener: `topicForm.reset()` statt `projectForm.reset()` |
| BUG-08 | 11.12.2026 | Maximilian | Themen | Neue Themen erscheinen unter „Thema hinzufügen“ statt in der Themenliste | Thema in der Liste / Thema am Kartenende | gering | F5 | behoben | `this.topicList.append(...)` statt `this.element.append(...)` |
| BUG-09 | 11.12.2026 | Maximilian | Thema anlegen | `TypeError`, Thema lässt sich nicht anlegen | Thema erscheint / Fehler in der Konsole | hoch | F5, TF-03 | behoben | lokale Variable `topicElement` statt nicht vorhandener Eigenschaft `this.topicElement` |
| BUG-10 | 11.12.2026 | Maximilian | Thema bearbeiten | Klick auf „Bearbeiten“ wirft einen Fehler | Dialog öffnet vorbefüllt / Fehler in der Konsole | hoch | F5 | behoben | Callback `onEdit` in `addTopic` an `new Topic(data, onEdit)` weitergereicht |
| BUG-11 | 11.12.2026 | Maximilian | Thema bearbeiten | Nach einmaligem Bearbeiten überschreibt jedes neue Thema das zuletzt bearbeitete | neues Thema / altes Thema geändert | hoch | F5 | behoben | `editingTopic` nach dem Absenden und in `handleAddTopic` auf `null` gesetzt |
| BUG-12 | 11.12.2026 | Maximilian | Thema bearbeiten | Badge-Farbe bleibt bei geänderter Priorität unverändert | neue Farbe / alte Farbe | gering | F5 | behoben | in `editTopic` zusätzlich `className` des Badges aktualisiert |
| BUG-13 | 11.12.2026 | Maximilian | Projektkarte | Gleiche ID `topic-list` bei jedem Projekt (ungültiges HTML) | eindeutige IDs / doppelte IDs | gering | Q1 | behoben | ID entfernt, Zugriff über `this.topicList` |
| BUG-14 | 11.12.2026 | Maximilian | Theme-Umschalter | Gewähltes Theme springt beim Seitenwechsel auf Dunkel zurück | Auswahl bleibt / Standard „dark“ | gering | – | behoben | Auswahl im `localStorage` gespeichert und beim Laden übernommen |
| BUG-15 | 11.12.2026 | Maximilian | Layout Themen | Themenzeilen nicht vertikal mittig, zusätzliche Trennlinie | wie Kopfzeile / verschoben | gering | – | behoben | Selektor auf Projektkarten begrenzt: `#project-list > article > .control-row:first-child` |
| BUG-16 | 11.12.2026 | Maximilian | Layout allgemein | Regeln ab Abschnitt „Themen“ in `style.css` greifen nicht | Gestaltung aktiv / ohne Wirkung | mittel | – | behoben | fehlende schließende Klammer ergänzt |
| BUG-17 | 11.12.2026 | Maximilian | Layout Hover | Geänderte Hover-Farbe wird nicht übernommen | neue Farbe / alte Farbe | gering | – | behoben | doppelte Regel weiter unten in `style.css` entfernt |
| BUG-18 | 11.12.2026 | Maximilian | Light Mode | Badges und Hover-Icons im Light Mode unter dem Mindestkontrast | ≥ 4,5:1 bzw. ≥ 3:1 / ca. 1,4–3,2:1 | mittel | Q1, TF-13 | behoben | getrennte Farben je Theme über `[data-theme]` |
| BUG-19 | 14.12.2026 | Maximilian | Dialoge | Bestätigen-Button im Dialog-Footer verzerrt | Buttons nebeneinander / Reset-Button volle Breite | gering | – | behoben | globale Button-Regel (`width: auto`) auch für `[type="reset"]` |
| BUG-20 | 14.12.2026 | Maximilian | Ziele | Checkbox erscheint nicht in der Zielzeile | Checkbox sichtbar / fehlt | mittel | F6 | behoben | `appendChild` (nur ein Element) durch `append(...)` ersetzt |
| BUG-21 | 14.12.2026 | Maximilian | Ziele | Nutzereingaben werden per `innerHTML` als HTML eingesetzt (XSS-Risiko) | Text wird als Text angezeigt / HTML wird ausgeführt | hoch | Q4 | behoben | Titel und Stunden über `textContent` eingesetzt |
| BUG-22 | 14.12.2026 | Maximilian | Deployment (VM) | `git pull` auf der VM bricht ab | Stand wird übernommen / Abbruch wegen unverfolgter Dateien | hoch | Q6 | behoben | unverfolgte `server.js` gesichert und entfernt, `package.json` per `git restore` zurückgesetzt |
| BUG-23 | 15.12.2026 | Maximilian | Registrierung | Passwortvergleich schlägt nie an | Hinweis bei ungleichen Passwörtern / kein Hinweis | mittel | F1, TF-01 | behoben | Feldwerte im Submit-Listener statt beim Laden der Seite gelesen |
| BUG-24 | 15.12.2026 | Maximilian | Registrierung | Weiterleitung zur Anmeldung wiederholt sich jede Sekunde | einmalige Weiterleitung / endlos | mittel | F1 | behoben | `setInterval` durch `setTimeout` ersetzt |
| BUG-25 | 15.12.2026 | Maximilian | Registrierung | Benutzername wird grün markiert, obwohl er bereits vergeben ist | rot mit Hinweis / grün | gering | F1, TF-01 | behoben | Grün erst nach erfolgreicher Serverantwort, bei 409 rot mit Meldung am Feld |
| BUG-26 | 15.12.2026 | Maximilian | Registrierung (Test) | `fetch` an `/api/register` liefert 405 | 201 / 405 ohne Inhalt | mittel | F1 | behoben | Test über Live Server lief ohne Express; Test über `node server.js` und `localhost:3000` |
