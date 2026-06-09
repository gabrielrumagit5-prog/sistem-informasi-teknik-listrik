const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dosenPath = path.join(__dirname, '..', 'data', 'dosen.json');

function getAllDosen() {
  try {
    const raw = fs.readFileSync(dosenPath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Gagal membaca data dosen:', err);
    return [];
  }
}

router.get('/', (req, res) => {
  const dosenList = getAllDosen();
  res.render('dosen', { title: 'Data Dosen', dosen: dosenList });
});

router.get('/:id', (req, res) => {
  const dosenList = getAllDosen();
  const dosen = dosenList.find(d => d.id === parseInt(req.params.id));
  if (!dosen) {
    return res.status(404).render('404', { title: 'Dosen Tidak Ditemukan' });
  }
  res.render('dosen-detail', { title: dosen.nama, dosen });
});

module.exports = router;