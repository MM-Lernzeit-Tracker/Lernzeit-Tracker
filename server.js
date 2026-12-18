/**
 * server.js – Express-Server des Lernzeit-Trackers
 * Liefert das Frontend aus public/ aus und stellt die API-Routen unter /api bereit.
 * Zugangsdaten zur Datenbank und das Session-Secret kommen aus der .env (Vorlage: .env.example).
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const path = require('path');
const express = require('express');
const { Pool } = require('pg');
const session = require('express-session');

const app = express();
const port = process.env.PORT || 3000;

/** Verbindungspool zur PostgreSQL-Datenbank; Werte aus der .env, sonst Standardwerte */
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'lernzeittracker',
  user: process.env.DB_USER || 'mm',
  password: process.env.DB_PASSWORD,
});

// Session: Server merkt sich angemeldete Benutzer, Browser bekommt nur ein Cookie mit der Session-ID
app.use(session({
  secret: process.env.SESSION_SECRET, // signiert das Cookie, damit es nicht gefälscht werden kann
  resave: false,                      // nur speichern, wenn sich die Session geändert hat
  saveUninitialized: false,           // keine Session für Besucher ohne Anmeldung
  rolling: true,                      // Ablaufzeit beginnt bei jeder Anfrage neu
  cookie: {
    maxAge: 30 * 60 * 1000,           // 30 Minuten ohne Aktivität → abgemeldet
    httpOnly: true,                   // Cookie für JavaScript im Browser nicht lesbar
    sameSite: 'lax',                  // nicht bei Anfragen von fremden Seiten mitschicken
  },
}));

// Startseite: zuerst zur Anmeldung
app.get('/', (req, res) => res.redirect('/anmelden/'));

// Pfade, die ohne Anmeldung erreichbar sind
const PUBLIC_PATHS = ['/anmelden/', '/registrieren/', '/shared/', '/api/login', '/api/register', '/api/health'];

// Zugriffsschutz: läuft vor jeder Anfrage, die bis hierher kommt
app.use((req, res, next) => {
  // angemeldet oder öffentlicher Pfad → weiter zur nächsten Middleware/Route
  if (req.session.userId || PUBLIC_PATHS.some((p) => req.path.startsWith(p))) {
    return next();
  }
  // API-Aufrufe bekommen 401 als JSON, Seitenaufrufe werden zur Anmeldung umgeleitet
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ error: 'Nicht angemeldet.' });
  }
  res.redirect('/anmelden/');
});

// Admin-Bereich: Seite und Benutzer-API nur mit Rolle "admin";
// steht vor express.static, damit die Adminseite nicht ungeprüft ausgeliefert wird
app.use(['/admin', '/api/users'], (req, res, next) => {
  if (req.session.role === 'admin') {
    return next();
  }
  // API: angemeldet, aber keine Berechtigung → 403; Seite: zurück zur Übersicht.
  // originalUrl statt path: app.use mit Pfad schneidet diesen aus req.path heraus
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(403).json({ error: 'Keine Berechtigung.' });
  }
  res.redirect('/index.html');
});

// Statische Dateien aus public/ ausliefern (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

// JSON im Request-Body auswerten, Ergebnis steht in req.body (für fetch-Anfragen aus dem Frontend)
app.use(express.json());

/**
 * GET /api/health
 * Prüft die Datenbankverbindung (Infrastruktur-Check MS 3a).
 * Antwort: 200 mit "DB: OK" | 500, wenn die Datenbank nicht erreichbar ist
 */
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.send('Lernzeit-Tracker – Infrastruktur-Check (MS 3a) läuft. DB: OK');
  } catch (err) {
    console.error('DB-Check fehlgeschlagen:', err.message);
    res.status(500).send('Lernzeit-Tracker läuft, DB-Verbindung prüfen.');
  }
});

/**
 * GET /api/users
 * Liefert alle Benutzer für die Adminseite (ohne Passwort-Hash).
 * Antwort: 200 mit Array der Benutzer | 500 Serverfehler
 */
app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, role, created_at FROM users');
    // rows ist bereits ein Array, wird direkt als JSON geschickt
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Benutzer laden fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Benutzer konnten nicht geladen werden.' });
  }
});

/**
 * DELETE /api/users/:id
 * Löscht den Benutzer mit der ID aus der URL.
 * Antwort: 200 gelöscht | 500 Serverfehler
 */
app.delete('/api/users/:id', async (req, res) => {
  try {
    // req.params.id: Wert aus der URL, z. B. /api/users/5 → "5"
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.status(200).json({ message: 'Benutzer gelöscht.' });
  } catch (err) {
    console.error('Benutzer löschen fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Benutzer konnte nicht gelöscht werden.' });
  }
});

/**
 * PUT /api/users/:id
 * Setzt die Rolle des Benutzers mit der ID aus der URL.
 * Body (JSON): { role: "user" | "admin" }
 * Antwort: 200 geändert | 500 Serverfehler
 */
app.put('/api/users/:id', async (req, res) => {
  try {
    // $1: neue Rolle aus dem Body, $2: ID aus der URL
    await pool.query('UPDATE users SET role = $1 WHERE id = $2', [req.body.role, req.params.id]);
    res.status(200).json({ message: 'Rolle geändert.' });
  } catch (err) {
    console.error('Benutzerrolle ändern fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Benutzerrolle konnte nicht geändert werden.' });
  }
});

/**
 * POST /api/register
 * Legt einen neuen Benutzer an; das Passwort wird nur als bcrypt-Hash gespeichert.
 * Body (JSON): { username: string, password: string }
 * Antwort: 201 angelegt | 400 Angaben fehlen | 409 Benutzername vergeben | 500 Serverfehler
 */
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Benutzername und Passwort sind erforderlich.' });
  }

  try {
    // Kostenfaktor 10: üblicher Standard zwischen Sicherheit und Rechenzeit
    const passwordHash = await bcrypt.hash(password, 10);
    // Platzhalter $1, $2: pg setzt die Werte sicher ein (Schutz vor SQL-Injection)
    await pool.query(
      'INSERT INTO users (username, password_hash) VALUES ($1, $2)',
      [username.trim(), passwordHash]
    );
    res.status(201).json({ message: 'Registrierung erfolgreich.' });
  } catch (err) {
    // 23505: PostgreSQL-Fehlercode für verletzte UNIQUE-Bedingung (Benutzername existiert bereits)
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Benutzername ist bereits vergeben.' });
    }
    console.error('Registrierung fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Registrierung fehlgeschlagen.' });
  }
});

/**
 * POST /api/login
 * Prüft Benutzername und Passwort gegen den gespeicherten bcrypt-Hash
 * und speichert bei Erfolg Benutzer-ID und Rolle in der Session.
 * Body (JSON): { username: string, password: string }
 * Antwort: 200 angemeldet | 400 Angaben fehlen | 401 Zugangsdaten falsch | 500 Serverfehler
 */
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Benutzername und Passwort sind erforderlich.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, username, password_hash, role FROM users WHERE username = $1',
      [username.trim()]
    );
    // rows[0]: erster Treffer, undefined wenn der Benutzer nicht existiert
    const user = result.rows[0];

    // gleiche Meldung für unbekannten Benutzer und falsches Passwort: verrät nicht, welche Namen existieren
    if (!user) {
      return res.status(401).json({ error: 'Benutzername oder Passwort falsch.' });
    }

    // compare hasht die Eingabe und vergleicht sie mit dem gespeicherten Hash
    const passwordOK = await bcrypt.compare(password, user.password_hash);
    if (!passwordOK) {
      return res.status(401).json({ error: 'Benutzername oder Passwort falsch.' });
    }

    // Benutzer in der Session merken; ab jetzt schickt der Browser das Session-Cookie mit.
    // Die Rolle wird für die Admin-Prüfung und /api/me gebraucht
    req.session.userId = user.id;
    req.session.role = user.role;

    res.status(200).json({ message: 'Anmeldung erfolgreich.' });
  } catch (err) {
    console.error('Anmeldung fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Anmeldung fehlgeschlagen.' });
  }
});

/**
 * POST /api/logout
 * Beendet die Session des angemeldeten Benutzers.
 * Antwort: 200 abgemeldet | 500 Serverfehler
 */
app.post('/api/logout', (req, res) => {
  // Session auf dem Server löschen; der Callback läuft, wenn das erledigt ist
  req.session.destroy((err) => {
    if (err) {
      console.error('Abmeldung fehlgeschlagen:', err.message);
      return res.status(500).json({ error: 'Abmeldung fehlgeschlagen.' });
    }
    // Cookie im Browser entfernen (Standardname von express-session)
    res.clearCookie('connect.sid');
    res.status(200).json({ message: 'Abmeldung erfolgreich.' });
  });
});

/**
 * GET /api/me
 * Liefert die Rolle des angemeldeten Benutzers aus der Session.
 * Antwort: 200 { role }
 */
app.get('/api/me', (req, res) => {
  // keine Datenbank nötig: die Rolle steht seit dem Login in der Session
  res.status(200).json({ role: req.session.role });
});

/**
 * GET /api/projects
 * Liefert die Projekte des angemeldeten Benutzers.
 * Antwort: 200 mit Array der Projekte | 500 Serverfehler
 */
app.get('/api/projects', async (req, res) => {
  try {
    // nur eigene Projekte: user_id aus der Session, nicht aus der Anfrage
    const result = await pool.query(
      'SELECT id, title, to_char(deadline, \'YYYY-MM-DD\') AS deadline FROM projects WHERE user_id = $1',
      [req.session.userId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Projekte laden fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Projekte konnten nicht geladen werden.' });
  }
});

/**
 * POST /api/projects
 * Legt ein Projekt für den angemeldeten Benutzer an.
 * Body (JSON): { title: string, deadline: string (JJJJ-MM-TT) }
 * Antwort: 201 mit dem angelegten Projekt { id, title, deadline } | 400 Angaben fehlen | 500 Serverfehler
 */
app.post('/api/projects', async (req, res) => {
  const { title, deadline } = req.body;

  if (!title || !deadline) {
    return res.status(400).json({ error: 'Titel und Deadline sind erforderlich.' });
  }

  try {
    // RETURNING: gibt die angelegte Zeile samt neuer ID zurück, ohne zweite Abfrage
    const result = await pool.query(
      'INSERT INTO projects (user_id, title, deadline) VALUES ($1, $2, $3) RETURNING id, title, to_char(deadline, \'YYYY-MM-DD\') AS deadline',
      [req.session.userId, title.trim(), deadline]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Projekt anlegen fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Projekt konnte nicht angelegt werden.' });
  }
});

/**
 * DELETE /api/projects/:id
 * Löscht ein Projekt des angemeldeten Benutzers.
 * Antwort: 200 gelöscht | 500 Serverfehler
 */
app.delete('/api/projects/:id', async (req, res) => {
  try {
    // user_id mitprüfen: fremde Projekte werden nicht gelöscht, auch wenn ihre ID in der URL steht
    await pool.query(
      'DELETE FROM projects WHERE id = $1 AND user_id = $2',
      [req.params.id, req.session.userId]
    );
    res.status(200).json({ message: 'Projekt gelöscht.' });
  } catch (err) {
    console.error('Projekt löschen fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Projekt konnte nicht gelöscht werden.' });
  }
});

/**
 * PUT /api/projects/:id
 * Ändert Titel und Deadline eines Projekts des angemeldeten Benutzers.
 * Body (JSON): { title: string, deadline: string (JJJJ-MM-TT) }
 * Antwort: 200 mit dem geänderten Projekt | 400 Angaben fehlen | 500 Serverfehler
 */
app.put('/api/projects/:id', async (req, res) => {
  const { title, deadline } = req.body;

  if (!title || !deadline) {
    return res.status(400).json({ error: 'Titel und Deadline sind erforderlich.' });
  }

  try {
    // user_id mitprüfen: nur eigene Projekte dürfen geändert werden
    const result = await pool.query(
      'UPDATE projects SET title = $1, deadline = $2 WHERE id = $3 AND user_id = $4 RETURNING id, title, to_char(deadline, \'YYYY-MM-DD\') AS deadline',
      [title.trim(), deadline, req.params.id, req.session.userId]
    );
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error('Projekt ändern fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Projekt konnte nicht geändert werden.' });
  }
});

/**
 * GET /api/topics
 * Liefert alle Themen aus den Projekten des angemeldeten Benutzers.
 * Antwort: 200 mit Array der Themen (inkl. project_id) | 500 Serverfehler
 */
app.get('/api/topics', async (req, res) => {
  try {
    // JOIN: Themen über ihr Projekt dem Benutzer zuordnen;
    // ORDER BY id, damit die Reihenfolge beim Laden stabil ist
    const result = await pool.query(
      `SELECT t.id, t.project_id, t.title, t.priority, t.status
       FROM topics t JOIN projects p ON p.id = t.project_id
       WHERE p.user_id = $1
       ORDER BY t.id`,
      [req.session.userId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Themen laden fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Themen konnten nicht geladen werden.' });
  }
});

/**
 * POST /api/topics
 * Legt ein Thema in einem Projekt des angemeldeten Benutzers an.
 * Body (JSON): { projectId: number, title: string, priority: number, status: string }
 * Antwort: 201 mit dem angelegten Thema | 400 Angaben fehlen | 404 Projekt nicht gefunden | 500 Serverfehler
 */
app.post('/api/topics', async (req, res) => {
  const { projectId, title, priority, status } = req.body;

  if (!projectId || !title) {
    return res.status(400).json({ error: 'Projekt und Titel sind erforderlich.' });
  }

  try {
    // INSERT ... SELECT: fügt nur ein, wenn das Projekt dem angemeldeten Benutzer gehört
    const result = await pool.query(
      `INSERT INTO topics (project_id, title, priority, status)
       SELECT $1, $2, $3, $4 FROM projects WHERE id = $1 AND user_id = $5
       RETURNING id, project_id, title, priority, status`,
      [projectId, title.trim(), priority, status, req.session.userId]
    );

    // keine Zeile eingefügt: Projekt existiert nicht oder gehört einem anderen Benutzer
    if (!result.rows[0]) {
      return res.status(404).json({ error: 'Projekt nicht gefunden.' });
    }
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Thema anlegen fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Thema konnte nicht angelegt werden.' });
  }
});

// Server erst starten, wenn alle Routen registriert sind
app.listen(port, () => {
  console.log(`Server läuft auf Port ${port}`);
});