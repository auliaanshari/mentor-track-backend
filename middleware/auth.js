// backend/middleware/auth.js

const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

module.exports = function (req, res, next) {
  // Ambil token dari header request
  const token = req.header('x-auth-token');

  // Cek jika tidak ada token
  if (!token) {
    return res.status(401).json({ message: 'Akses ditolak. Tidak ada token.' });
  }

  // Verifikasi token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user; // Simpan payload user ke object request
    next(); // Lanjutkan ke proses selanjutnya (route handler)
  } catch (err) {
    res.status(401).json({ message: 'Token tidak valid.' });
  }
};
