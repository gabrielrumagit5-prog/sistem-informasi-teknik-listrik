const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Konfigurasi upload gambar
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'public', 'images', 'uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Hanya file gambar yang diizinkan (jpeg, jpg, png, gif, webp)'));
    }
  }
});

// Middleware
function isLoggedIn(req, res, next) {
  if (req.session && req.session.user) return next();
  res.redirect('/admin/login');
}

function isSuperAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === 'superadmin') return next();
  res.status(403).render('admin/403', { title: 'Akses Ditolak' });
}

// Helper
function readJSON(filename) {
  try {
    const filePath = path.join(__dirname, '..', 'data', filename);
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    const arrayFiles = ['dosen.json', 'berita.json', 'fasilitas.json', 'pengumuman.json', 'kurikulum.json', 'users.json'];
    if (filename === 'kalender.json') {
      if (!parsed.kegiatan || !Array.isArray(parsed.kegiatan)) parsed.kegiatan = [];
      return parsed;
    }
    if (arrayFiles.includes(filename) && !Array.isArray(parsed)) {
      console.error(`File ${filename} bukan array, dikembalikan [].`);
      return [];
    }
    return parsed;
  } catch (err) {
    console.error(`Gagal baca ${filename}:`, err.message);
    if (filename === 'kalender.json') return { tahun_akademik: '', semester: '', kegiatan: [] };
    if (['dosen.json', 'berita.json', 'fasilitas.json', 'pengumuman.json', 'kurikulum.json', 'users.json'].includes(filename)) return [];
    return {};
  }
}

function writeJSON(filename, data) {
  const filePath = path.join(__dirname, '..', 'data', filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ==================== LOGIN / LOGOUT ====================
router.get('/login', (req, res) => {
  res.render('admin/login', { title: 'Login Admin', error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const users = readJSON('users.json');
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    req.session.user = user;
    return res.redirect('/admin/dashboard');
  }
  res.render('admin/login', { title: 'Login Admin', error: 'Username atau password salah' });
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/admin/login'));
});

// ==================== DASHBOARD ====================
router.get('/dashboard', isLoggedIn, (req, res) => {
  res.render('admin/dashboard', { title: 'Dashboard Admin', user: req.session.user });
});

// ==================== MANAJEMEN USER (SUPERADMIN) ====================
router.get('/users', isLoggedIn, isSuperAdmin, (req, res) => {
  const users = readJSON('users.json');
  const dosen = readJSON('dosen.json');
  res.render('admin/user-list', { title: 'Kelola User', users, dosen });
});

router.get('/users/tambah', isLoggedIn, isSuperAdmin, (req, res) => {
  const dosen = readJSON('dosen.json');
  const users = readJSON('users.json');
  const availableDosen = dosen.filter(d => !users.find(u => u.dosen_id === d.id));
  res.render('admin/user-form', { title: 'Tambah User', dosen: availableDosen, user: null, action: '/admin/users' });
});

router.post('/users', isLoggedIn, isSuperAdmin, (req, res) => {
  const users = readJSON('users.json');
  const newUser = {
    id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
    username: req.body.username,
    password: req.body.password,
    role: req.body.role,
    dosen_id: req.body.dosen_id ? parseInt(req.body.dosen_id) : null
  };
  users.push(newUser);
  writeJSON('users.json', users);
  res.redirect('/admin/users');
});

router.delete('/users/:id', isLoggedIn, isSuperAdmin, (req, res) => {
  let users = readJSON('users.json');
  users = users.filter(u => u.id !== parseInt(req.params.id));
  writeJSON('users.json', users);
  res.redirect('/admin/users');
});

// ==================== DOSEN ====================
router.get('/dosen', isLoggedIn, (req, res) => {
  if (req.session.user.role === 'dosen') {
    const dosenList = readJSON('dosen.json');
    const dosen = dosenList.find(d => d.id === req.session.user.dosen_id);
    if (!dosen) return res.status(404).send('Data dosen Anda tidak ditemukan.');
    return res.redirect(`/admin/dosen/${dosen.id}/edit`);
  }
  const dosen = readJSON('dosen.json');
  res.render('admin/dosen-list', { title: 'Kelola Dosen', dosen });
});

router.get('/dosen/tambah', isLoggedIn, isSuperAdmin, (req, res) => {
  res.render('admin/dosen-form', { title: 'Tambah Dosen', dosen: null, action: '/admin/dosen' });
});

router.post('/dosen', isLoggedIn, isSuperAdmin, upload.single('foto_file'), (req, res) => {
  const dosenList = readJSON('dosen.json');
  let foto = req.body.foto;
  if (req.file) {
    foto = '/images/uploads/' + req.file.filename;
  } else if (!foto) {
    foto = `https://ui-avatars.com/api/?name=${encodeURIComponent(req.body.nama)}&background=random&size=150`;
  }
  const newDosen = {
    id: dosenList.length ? Math.max(...dosenList.map(d => d.id)) + 1 : 1,
    nidn: req.body.nidn,
    nama: req.body.nama,
    jabatan: req.body.jabatan,
    bidang: req.body.bidang,
    email: req.body.email,
    foto: foto,
    jurnal: [],
    akademik: [],
    penelitian: []
  };
  dosenList.push(newDosen);
  writeJSON('dosen.json', dosenList);
  res.redirect('/admin/dosen?toast=Data dosen berhasil ditambahkan');

});

router.get('/dosen/:id/edit', isLoggedIn, (req, res) => {
  const dosenList = readJSON('dosen.json');
  const dosen = dosenList.find(d => d.id === parseInt(req.params.id));
  if (!dosen) return res.status(404).send('Dosen tidak ditemukan');
  if (req.session.user.role === 'dosen' && req.session.user.dosen_id !== dosen.id) {
    return res.status(403).send('Anda hanya bisa mengedit data sendiri');
  }
  res.render('admin/dosen-form', { title: 'Edit Dosen', dosen, action: `/admin/dosen/${dosen.id}?_method=PUT` });
});

router.put('/dosen/:id', isLoggedIn, upload.single('foto_file'), (req, res) => {
  let dosenList = readJSON('dosen.json');
  const index = dosenList.findIndex(d => d.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).send('Dosen tidak ditemukan');
  if (req.session.user.role === 'dosen' && req.session.user.dosen_id !== dosenList[index].id) {
    return res.status(403).send('Anda hanya bisa mengedit data sendiri');
  }
  dosenList[index].nidn = req.body.nidn;
  dosenList[index].nama = req.body.nama;
  dosenList[index].jabatan = req.body.jabatan;
  dosenList[index].bidang = req.body.bidang;
  dosenList[index].email = req.body.email;
  if (req.file) {
    dosenList[index].foto = '/images/uploads/' + req.file.filename;
  } else if (req.body.foto) {
    dosenList[index].foto = req.body.foto;
  }
  try {
    dosenList[index].jurnal = JSON.parse(req.body.jurnal || '[]');
    dosenList[index].akademik = JSON.parse(req.body.akademik || '[]');
    dosenList[index].penelitian = JSON.parse(req.body.penelitian || '[]');
  } catch (e) {
    return res.send('Format JSON tidak valid untuk jurnal/akademik/penelitian.');
  }
  writeJSON('dosen.json', dosenList);
  res.redirect('/admin/dosen?toast=Data dosen berhasil ditambahkan');

});

router.delete('/dosen/:id', isLoggedIn, isSuperAdmin, (req, res) => {
  let dosenList = readJSON('dosen.json');
  dosenList = dosenList.filter(d => d.id !== parseInt(req.params.id));
  writeJSON('dosen.json', dosenList);
  res.redirect('/admin/dosen?toast=Data dosen berhasil dihapus');

});

// ==================== BERITA ====================
router.get('/berita', isLoggedIn, isSuperAdmin, (req, res) => {
  const berita = readJSON('berita.json');
  res.render('admin/berita-list', { title: 'Kelola Berita', berita });
});

router.get('/berita/tambah', isLoggedIn, isSuperAdmin, (req, res) => {
  res.render('admin/berita-form', { title: 'Tambah Berita', berita: null, action: '/admin/berita' });
});

router.post('/berita', isLoggedIn, isSuperAdmin, (req, res) => {
  const beritaList = readJSON('berita.json');
  const newId = beritaList.length ? Math.max(...beritaList.map(b => b.id)) + 1 : 1;
  beritaList.push({
    id: newId,
    judul: req.body.judul,
    tanggal: req.body.tanggal,
    ringkasan: req.body.ringkasan,
    gambar: req.body.gambar || 'https://images.unsplash.com/photo-1504328341006-1e60e6e1e9f7?w=600',
    isi: req.body.isi
  });
  writeJSON('berita.json', beritaList);
  res.redirect('/admin/berita');
});

router.get('/berita/:id/edit', isLoggedIn, isSuperAdmin, (req, res) => {
  const beritaList = readJSON('berita.json');
  const berita = beritaList.find(b => b.id === parseInt(req.params.id));
  if (!berita) return res.status(404).send('Berita tidak ditemukan');
  res.render('admin/berita-form', { title: 'Edit Berita', berita, action: `/admin/berita/${berita.id}?_method=PUT` });
});

router.put('/berita/:id', isLoggedIn, isSuperAdmin, (req, res) => {
  let beritaList = readJSON('berita.json');
  const index = beritaList.findIndex(b => b.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).send('Berita tidak ditemukan');
  beritaList[index] = {
    ...beritaList[index],
    judul: req.body.judul,
    tanggal: req.body.tanggal,
    ringkasan: req.body.ringkasan,
    gambar: req.body.gambar,
    isi: req.body.isi
  };
  writeJSON('berita.json', beritaList);
  res.redirect('/admin/berita');
});

router.delete('/berita/:id', isLoggedIn, isSuperAdmin, (req, res) => {
  let beritaList = readJSON('berita.json');
  beritaList = beritaList.filter(b => b.id !== parseInt(req.params.id));
  writeJSON('berita.json', beritaList);
  res.redirect('/admin/berita');
});

// ==================== PENGUMUMAN ====================
router.get('/pengumuman', isLoggedIn, isSuperAdmin, (req, res) => {
  const pengumuman = readJSON('pengumuman.json');
  res.render('admin/pengumuman-list', { title: 'Kelola Pengumuman', pengumuman });
});

router.get('/pengumuman/tambah', isLoggedIn, isSuperAdmin, (req, res) => {
  res.render('admin/pengumuman-form', { title: 'Tambah Pengumuman', pengumuman: null, action: '/admin/pengumuman' });
});

router.post('/pengumuman', isLoggedIn, isSuperAdmin, (req, res) => {
  const pengumumanList = readJSON('pengumuman.json');
  const newId = pengumumanList.length ? Math.max(...pengumumanList.map(p => p.id)) + 1 : 1;
  pengumumanList.push({
    id: newId,
    judul: req.body.judul,
    tanggal: req.body.tanggal,
    kategori: req.body.kategori,
    jenis: req.body.jenis || 'teks',
    url: req.body.url || ''
  });
  writeJSON('pengumuman.json', pengumumanList);
  res.redirect('/admin/pengumuman');
});

router.delete('/pengumuman/:id', isLoggedIn, isSuperAdmin, (req, res) => {
  let pengumumanList = readJSON('pengumuman.json');
  pengumumanList = pengumumanList.filter(p => p.id !== parseInt(req.params.id));
  writeJSON('pengumuman.json', pengumumanList);
  res.redirect('/admin/pengumuman');
});

// ==================== KURIKULUM ====================
router.get('/kurikulum', isLoggedIn, isSuperAdmin, (req, res) => {
  const kurikulum = readJSON('kurikulum.json');
  res.render('admin/kurikulum-list', { title: 'Kelola Kurikulum', kurikulum });
});

router.get('/kurikulum/:semester/edit', isLoggedIn, isSuperAdmin, (req, res) => {
  const kurikulum = readJSON('kurikulum.json');
  const semester = kurikulum.find(s => s.semester === parseInt(req.params.semester));
  if (!semester) return res.status(404).send('Semester tidak ditemukan');
  res.render('admin/kurikulum-edit-semester', { title: `Edit Semester ${req.params.semester}`, semester });
});

router.post('/kurikulum/:semester', isLoggedIn, isSuperAdmin, (req, res) => {
  const kurikulum = readJSON('kurikulum.json');
  const index = kurikulum.findIndex(s => s.semester === parseInt(req.params.semester));
  if (index === -1) return res.status(404).send('Semester tidak ditemukan');
  const matakuliah = req.body.matakuliah.split('\n').filter(mk => mk.trim() !== '').map(mk => mk.trim());
  kurikulum[index].matakuliah = matakuliah;
  writeJSON('kurikulum.json', kurikulum);
  res.redirect('/admin/kurikulum');
});

// ==================== KALENDER ====================
router.get('/kalender', isLoggedIn, isSuperAdmin, (req, res) => {
  const kalender = readJSON('kalender.json');
  res.render('admin/kalender-list', { title: 'Kelola Kalender Akademik', kalender });
});

router.get('/kalender/tambah', isLoggedIn, isSuperAdmin, (req, res) => {
  res.render('admin/kalender-form', { title: 'Tambah Kegiatan', action: '/admin/kalender', kegiatan: null });
});

router.post('/kalender', isLoggedIn, isSuperAdmin, (req, res) => {
  const kalender = readJSON('kalender.json');
  kalender.kegiatan.push({ tanggal: req.body.tanggal, kegiatan: req.body.kegiatan });
  writeJSON('kalender.json', kalender);
  res.redirect('/admin/kalender');
});

router.delete('/kalender/:index', isLoggedIn, isSuperAdmin, (req, res) => {
  const kalender = readJSON('kalender.json');
  kalender.kegiatan.splice(parseInt(req.params.index), 1);
  writeJSON('kalender.json', kalender);
  res.redirect('/admin/kalender');
});

router.post('/kalender/tahun', isLoggedIn, isSuperAdmin, (req, res) => {
  const kalender = readJSON('kalender.json');
  kalender.tahun_akademik = req.body.tahun_akademik;
  kalender.semester = req.body.semester;
  writeJSON('kalender.json', kalender);
  res.redirect('/admin/kalender');
});

// ==================== PROFIL PRODI ====================
router.get('/profil', isLoggedIn, isSuperAdmin, (req, res) => {
  const tentang = readJSON('tentang.json');
  res.render('admin/profil', { title: 'Edit Profil Prodi', tentang });
});

router.post('/profil', isLoggedIn, isSuperAdmin, (req, res) => {
  const tentang = {
    visi: req.body.visi,
    misi: req.body.misi.split('\n').filter(m => m.trim() !== '').map(m => m.trim()),
    sejarah: req.body.sejarah,
    akreditasi: {
      lembaga: req.body.lembaga,
      nilai: req.body.nilai,
      tahun: parseInt(req.body.tahun),
      berlaku_hingga: parseInt(req.body.berlaku)
    },
    struktur_organisasi: JSON.parse(req.body.struktur_organisasi || '[]')
  };
  writeJSON('tentang.json', tentang);
  res.redirect('/admin/profil');
});

// ==================== PENELITIAN (Superadmin) ====================
router.get('/penelitian', isLoggedIn, isSuperAdmin, (req, res) => {
  const penelitian = readJSON('penelitian.json');
  res.render('admin/penelitian-list', { title: 'Kelola Penelitian', penelitian });
});

router.get('/penelitian/tambah', isLoggedIn, isSuperAdmin, (req, res) => {
  res.render('admin/penelitian-form', { title: 'Tambah Penelitian', penelitian: null, action: '/admin/penelitian' });
});

router.post('/penelitian', isLoggedIn, isSuperAdmin, upload.single('gambar_file'), (req, res) => {
  const penelitianList = readJSON('penelitian.json');
  const newId = penelitianList.length ? Math.max(...penelitianList.map(p => p.id)) + 1 : 1;
  let gambar = req.body.gambar;
  if (req.file) {
    gambar = '/images/uploads/' + req.file.filename;
  }
  penelitianList.push({
    id: newId,
    judul: req.body.judul,
    ketua: req.body.ketua,
    tahun: parseInt(req.body.tahun),
    sumber_dana: req.body.sumber_dana,
    abstrak: req.body.abstrak,
    url: req.body.url,
    gambar: gambar || 'https://images.unsplash.com/photo-1504328341006-1e60e6e1e9f7?w=600'
  });
  writeJSON('penelitian.json', penelitianList);
  res.redirect('/admin/penelitian');
});

router.get('/penelitian/:id/edit', isLoggedIn, isSuperAdmin, (req, res) => {
  const penelitianList = readJSON('penelitian.json');
  const p = penelitianList.find(item => item.id === parseInt(req.params.id));
  if (!p) return res.status(404).send('Data tidak ditemukan');
  res.render('admin/penelitian-form', {
    title: 'Edit Penelitian',
    penelitian: p,
    action: `/admin/penelitian/${p.id}?_method=PUT`
  });
});

router.put('/penelitian/:id', isLoggedIn, isSuperAdmin, upload.single('gambar_file'), (req, res) => {
  let penelitianList = readJSON('penelitian.json');
  const index = penelitianList.findIndex(item => item.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).send('Data tidak ditemukan');
  
  penelitianList[index].judul = req.body.judul;
  penelitianList[index].ketua = req.body.ketua;
  penelitianList[index].tahun = parseInt(req.body.tahun);
  penelitianList[index].sumber_dana = req.body.sumber_dana;
  penelitianList[index].abstrak = req.body.abstrak;
  penelitianList[index].url = req.body.url;
  if (req.file) {
    penelitianList[index].gambar = '/images/uploads/' + req.file.filename;
  } else if (req.body.gambar) {
    penelitianList[index].gambar = req.body.gambar;
  }
  
  writeJSON('penelitian.json', penelitianList);
  res.redirect('/admin/penelitian');
});

router.delete('/penelitian/:id', isLoggedIn, isSuperAdmin, (req, res) => {
  let penelitianList = readJSON('penelitian.json');
  penelitianList = penelitianList.filter(item => item.id !== parseInt(req.params.id));
  writeJSON('penelitian.json', penelitianList);
  res.redirect('/admin/penelitian');
});

// ==================== FASILITAS ====================
router.get('/fasilitas', isLoggedIn, isSuperAdmin, (req, res) => {
  const fasilitas = readJSON('fasilitas.json');
  res.render('admin/fasilitas-list', { title: 'Kelola Fasilitas', fasilitas });
});

router.get('/fasilitas/tambah', isLoggedIn, isSuperAdmin, (req, res) => {
  res.render('admin/fasilitas-form', { title: 'Tambah Fasilitas', fasilitas: null, action: '/admin/fasilitas' });
});

router.post('/fasilitas', isLoggedIn, isSuperAdmin, upload.single('gambar_file'), (req, res) => {
  const fasilitasList = readJSON('fasilitas.json');
  let gambar = req.body.gambar;
  if (req.file) gambar = '/images/uploads/' + req.file.filename;
  fasilitasList.push({
    nama: req.body.nama,
    deskripsi: req.body.deskripsi,
    gambar: gambar
  });
  writeJSON('fasilitas.json', fasilitasList);
  res.redirect('/admin/fasilitas');
});

router.get('/fasilitas/:index/edit', isLoggedIn, isSuperAdmin, (req, res) => {
  const fasilitasList = readJSON('fasilitas.json');
  const fasilitas = fasilitasList[parseInt(req.params.index)];
  if (!fasilitas) return res.status(404).send('Fasilitas tidak ditemukan');
  res.render('admin/fasilitas-form', {
    title: 'Edit Fasilitas',
    fasilitas: fasilitas,
    action: `/admin/fasilitas/${req.params.index}?_method=PUT`
  });
});

router.put('/fasilitas/:index', isLoggedIn, isSuperAdmin, upload.single('gambar_file'), (req, res) => {
  const fasilitasList = readJSON('fasilitas.json');
  const index = parseInt(req.params.index);
  if (!fasilitasList[index]) return res.status(404).send('Fasilitas tidak ditemukan');
  
  fasilitasList[index].nama = req.body.nama;
  fasilitasList[index].deskripsi = req.body.deskripsi;
  if (req.file) {
    fasilitasList[index].gambar = '/images/uploads/' + req.file.filename;
  } else if (req.body.gambar) {
    fasilitasList[index].gambar = req.body.gambar;
  }
  
  writeJSON('fasilitas.json', fasilitasList);
  res.redirect('/admin/fasilitas');
});

router.delete('/fasilitas/:index', isLoggedIn, isSuperAdmin, (req, res) => {
  let fasilitasList = readJSON('fasilitas.json');
  fasilitasList.splice(parseInt(req.params.index), 1);
  writeJSON('fasilitas.json', fasilitasList);
  res.redirect('/admin/fasilitas');
});
// ==================== MITRA / KERJASAMA (Superadmin) ====================
router.get('/mitra', isLoggedIn, isSuperAdmin, (req, res) => {
  const mitra = readJSON('kerjasama.json');
  res.render('admin/mitra-list', { title: 'Kelola Mitra Industri', mitra });
});

router.get('/mitra/tambah', isLoggedIn, isSuperAdmin, (req, res) => {
  res.render('admin/mitra-form', { title: 'Tambah Mitra', mitra: null, action: '/admin/mitra' });
});

router.post('/mitra', isLoggedIn, isSuperAdmin, upload.single('logo_file'), (req, res) => {
  const mitraList = readJSON('kerjasama.json');
  const newId = mitraList.length ? Math.max(...mitraList.map(m => m.id)) + 1 : 1;
  let logo = req.body.logo;
  if (req.file) {
    logo = '/images/uploads/' + req.file.filename;
  }
  mitraList.push({
    id: newId,
    nama: req.body.nama,
    logo: logo || '/images/uploads/default-mitra.png',
    deskripsi: req.body.deskripsi || ''
  });
  writeJSON('kerjasama.json', mitraList);
  res.redirect('/admin/mitra?toast=Mitra berhasil ditambahkan');
});

router.get('/mitra/:id/edit', isLoggedIn, isSuperAdmin, (req, res) => {
  const mitraList = readJSON('kerjasama.json');
  const mitra = mitraList.find(m => m.id === parseInt(req.params.id));
  if (!mitra) return res.status(404).send('Mitra tidak ditemukan');
  res.render('admin/mitra-form', {
    title: 'Edit Mitra',
    mitra: mitra,
    action: `/admin/mitra/${mitra.id}?_method=PUT`
  });
});

router.put('/mitra/:id', isLoggedIn, isSuperAdmin, upload.single('logo_file'), (req, res) => {
  let mitraList = readJSON('kerjasama.json');
  const index = mitraList.findIndex(m => m.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).send('Mitra tidak ditemukan');
  
  mitraList[index].nama = req.body.nama;
  mitraList[index].deskripsi = req.body.deskripsi || '';
  if (req.file) {
    mitraList[index].logo = '/images/uploads/' + req.file.filename;
  } else if (req.body.logo) {
    mitraList[index].logo = req.body.logo;
  }
  
  writeJSON('kerjasama.json', mitraList);
  res.redirect('/admin/mitra?toast=Mitra berhasil diperbarui');
});

router.delete('/mitra/:id', isLoggedIn, isSuperAdmin, (req, res) => {
  let mitraList = readJSON('kerjasama.json');
  mitraList = mitraList.filter(m => m.id !== parseInt(req.params.id));
  writeJSON('kerjasama.json', mitraList);
  res.redirect('/admin/mitra?toast=Mitra berhasil dihapus');
});
module.exports = router;