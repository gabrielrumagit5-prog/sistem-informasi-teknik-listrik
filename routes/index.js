const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

function readJSON(filename) {
  try {
    const filePath = path.join(__dirname, '..', 'data', filename);
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Gagal baca ${filename}:`, err.message);
    // Default fallback
    if (filename.endsWith('.json')) {
      try {
        // Tebak apakah seharusnya array atau object
        if (['dosen.json', 'berita.json', 'fasilitas.json', 'pengumuman.json', 'kurikulum.json', 'kalender.json'].includes(filename)) {
          return filename === 'kalender.json' ? { tahun_akademik: '', semester: '', kegiatan: [] } : [];
        }
      } catch (e) {}
    }
    return {};
  }
}

// ==================== BERANDA ====================
router.get('/', (req, res) => {
  const berita = readJSON('berita.json').slice(0, 3);
  const pengumuman = readJSON('pengumuman.json');
  const fasilitas = readJSON('fasilitas.json');
  const kurikulum = readJSON('kurikulum.json');
  const kerjasama = readJSON('kerjasama.json');
  const testimoni = readJSON('testimoni.json');
  const statistik = readJSON('statistik.json');
  const dosen = readJSON('dosen.json');

  // Hitung jumlah aktual dari data
  const jumlahDosen = Array.isArray(dosen) ? dosen.length : (statistik.dosen || 0);
  const jumlahLab = Array.isArray(fasilitas) ? fasilitas.length : (statistik.laboratorium || 0);

  // Gabungkan: statistik asli (mahasiswa, akreditasi, lulusan) + data realtime (dosen, laboratorium)
  const statistikFinal = {
    mahasiswa: statistik.mahasiswa || 150,
    dosen: jumlahDosen,
    laboratorium: jumlahLab,
    akreditasi: statistik.akreditasi || 'B',
    lulusan: statistik.lulusan || 500
  };

  res.render('index', {
    title: 'Sistem Informasi D3 Teknik Listrik',
    berita,
    pengumuman,
    fasilitas,
    kurikulum,
    statistik: statistikFinal,
    kerjasama,
    testimoni
  });
});

// ==================== TENTANG ====================
router.get('/tentang', (req, res) => {
  const tentang = readJSON('tentang.json');
  res.render('tentang', { title: 'Tentang Prodi', tentang });
});

// ==================== KURIKULUM ====================
router.get('/kurikulum', (req, res) => {
  const kurikulum = readJSON('kurikulum.json');
  res.render('kurikulum', { title: 'Kurikulum', kurikulum });
});

// ==================== KALENDER ====================
router.get('/kalender', (req, res) => {
  const kalender = readJSON('kalender.json');
  res.render('kalender', { title: 'Kalender Akademik', kalender });
});

// ==================== FASILITAS ====================
router.get('/fasilitas', (req, res) => {
  const fasilitas = readJSON('fasilitas.json');
  res.render('fasilitas', { title: 'Fasilitas', fasilitas });
});

// ==================== PENELITIAN ====================
router.get('/penelitian', (req, res) => {
  const penelitian = readJSON('penelitian.json');
  res.render('penelitian', { title: 'Penelitian & Pengabdian', penelitian });
});

// ==================== KEMAHASISWAAN ====================
router.get('/kemahasiswaan', (req, res) => {
  const kemahasiswaan = readJSON('kemahasiswaan.json');
  res.render('kemahasiswaan', { title: 'Kemahasiswaan', kemahasiswaan });
});

// ==================== GALERI ====================
router.get('/galeri', (req, res) => {
  const berita = readJSON('berita.json');
  const fasilitas = readJSON('fasilitas.json');
  const galeri = [
    ...berita.map(b => ({ src: b.gambar, caption: b.judul })),
    ...fasilitas.map(f => ({ src: f.gambar, caption: f.nama }))
  ];
  res.render('galeri', { title: 'Galeri', galeri });
});

// ==================== BERITA ====================
router.get('/berita', (req, res) => {
  const berita = readJSON('berita.json');
  res.render('berita-list', { title: 'Berita', berita });
});

router.get('/berita/:id', (req, res) => {
  const beritaList = readJSON('berita.json');
  const berita = beritaList.find(b => b.id === parseInt(req.params.id));
  if (!berita) return res.status(404).render('404', { title: 'Berita tidak ditemukan' });
  res.render('berita-detail', { title: berita.judul, berita });
});

// ==================== KONTAK ====================
router.get('/kontak', (req, res) => {
  res.render('kontak', { title: 'Kontak' });
});

module.exports = router;