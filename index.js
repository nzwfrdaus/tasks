console.log
const express = require('express');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
app.use(express.json());

// ================== DATABASE ==================
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'taskss',
  password: '12345',
  port: 5432,
});

// Test koneksi sekali saja
pool.connect()
  .then(() => console.log("✅ Database taskss terhubung"))
  .catch(err => console.error("❌ Gagal koneksi:", err));


// ================== LOG ==================
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});


// ================== ROUTES ==================

// GET ALL
app.get('/taskss', async (req, res) => {
  console.log("🔥 HIT /taskss"); // debug

  try {
    const result = await pool.query('SELECT * FROM taskss ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error("GET ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// GET BY ID
app.get('/taskss/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM taskss WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("GET BY ID ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// POST
app.post('/taskss', async (req, res) => {
  const { title, description } = req.body;

  if (!title) {
    return res.status(400).json({ error: "Title wajib diisi" });
  }

  try {
    const result = await pool.query(
      'INSERT INTO taskss (title, description) VALUES ($1, $2) RETURNING *',
      [title, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// PUT
app.put('/taskss/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, is_completed } = req.body;

  try {
    const result = await pool.query(
      `UPDATE taskss 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           is_completed = COALESCE($3, is_completed)
       WHERE id = $4 RETURNING *`,
      [title, description, is_completed, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("PUT ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// DELETE
app.delete('/taskss/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM taskss WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }

    res.json({ message: "Berhasil dihapus", data: result.rows[0] });
  } catch (err) {
    console.error("DELETE ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// ================== 404 HANDLER ==================
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan" });
});


// ================== SERVER ==================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server jalan di http://localhost:${PORT}`);
});