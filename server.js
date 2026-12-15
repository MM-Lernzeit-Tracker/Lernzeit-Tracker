/**
 * server.js – Express-Server des Lernzeit-Trackers
 * Liefert das Frontend aus public/ aus und stellt die API-Routen unter /api bereit.
 * Zugangsdaten zur Datenbank kommen aus der .env (Vorlage: .env.example).
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const path = require('path');
const express = require('express');
const { Pool } = require('pg');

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
// Startseite: zuerst zur Anmeldung
app.get('/', (req, res) => res.redirect('/anmelden/'));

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
 * Prüft Benutzername und Passwort gegen den gespeicherten bcrypt-Hash.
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

    res.status(200).json({ message: 'Anmeldung erfolgreich.' });
  } catch (err) {
    console.error('Anmeldung fehlgeschlagen:', err.message);
    res.status(500).json({ error: 'Anmeldung fehlgeschlagen.' });
  }
});

// Server erst starten, wenn alle Routen registriert sind
app.listen(port, () => {
  console.log(`Server läuft auf Port ${port}`);
});
