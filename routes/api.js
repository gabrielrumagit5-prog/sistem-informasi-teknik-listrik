const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Helper baca file JSON
function readJSON(filename) {
  try {
    const filePath = path.join(__dirname, '..', 'data', filename);
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.error(`Gagal baca ${filename}:`, err.message);
    return null;
  }
}

// ---------- DOSEN ----------
router.get('/dosen', (req, res) => {
  const data = readJSON('dosen.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat data dosen' });
  res.json(data);
});

router.get('/dosen/:id', (req, res) => {
  const data = readJSON('dosen.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat data dosen' });
  const dosen = data.find(d => d.id === parseInt(req.params.id));
  if (!dosen) return res.status(404).json({ error: 'Dosen tidak ditemukan' });
  res.json(dosen);
});

// ---------- BERITA ----------
router.get('/berita', (req, res) => {
  const data = readJSON('berita.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat berita' });
  res.json(data);
});

router.get('/berita/:id', (req, res) => {
  const data = readJSON('berita.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat berita' });
  const berita = data.find(b => b.id === parseInt(req.params.id));
  if (!berita) return res.status(404).json({ error: 'Berita tidak ditemukan' });
  res.json(berita);
});

// ---------- FASILITAS ----------
router.get('/fasilitas', (req, res) => {
  const data = readJSON('fasilitas.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat fasilitas' });
  res.json(data);
});

// ---------- KURIKULUM ----------
router.get('/kurikulum', (req, res) => {
  const data = readJSON('kurikulum.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat kurikulum' });
  res.json(data);
});

// ---------- PENGUMUMAN ----------
router.get('/pengumuman', (req, res) => {
  const data = readJSON('pengumuman.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat pengumuman' });
  res.json(data);
});

// ---------- KALENDER ----------
router.get('/kalender', (req, res) => {
  const data = readJSON('kalender.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat kalender' });
  res.json(data);
});

// ---------- PROFIL ----------
router.get('/profil', (req, res) => {
  const data = readJSON('tentang.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat profil prodi' });
  res.json(data);
});

// ---------- STATISTIK ----------
router.get('/statistik', (req, res) => {
  const data = readJSON('statistik.json');
  if (!data) return res.status(500).json({ error: 'Gagal memuat statistik' });
  res.json(data);
});

module.exports = router;