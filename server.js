require('dotenv').config();
const path = require('path');
const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3000;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'lernzeittracker',
  user: process.env.DB_USER || 'mm',
  password: process.env.DB_PASSWORD,
});

// Statische Dateien aus dem Ordner "public" ausliefern (z. B. index.html, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

// DB-Status-Check unter /api/health erreichbar halten
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.send('Lernzeit-Tracker – Infrastruktur-Check (MS 3a) läuft. DB: OK');
  } catch (err) {
    console.error('DB-Check fehlgeschlagen:', err.message);
    res.status(500).send('Lernzeit-Tracker läuft, DB-Verbindung prüfen.');
  }
});

app.listen(port, () => {
  console.log(`Server läuft auf Port ${port}`);
});