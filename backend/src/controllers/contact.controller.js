// src/controllers/contact.controller.js
const prisma = require('../config/db');
const AppError = require('../utils/AppError');

exports.sendContactMessage = async (req, res, next) => {
  try {
    // 🔍 Debug log (bisa dihapus nanti)
    console.log('📥 Request body:', req.body);
    console.log('📥 Content-Type:', req.headers['content-type']);

    // ✅ Ambil data yang SESUAI dengan form Anda
    const { name, email, message } = req.body;

    // Validasi: Pastikan 3 field ini ada
    if (!name || !email || !message) {
      return next(new AppError('Nama, email, dan pesan wajib diisi', 400));
    }

    // Validasi email format sederhana
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return next(new AppError('Format email tidak valid', 400));
    }

    // ✅ Simpan ke database (tabel ContactMessage)
    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,      // ← dari input "Your Name"
        email,     // ← dari input "Your Email"  
        message,   // ← dari textarea "Your Message"
        status: 'unread',
      },
    });

    console.log('✅ Pesan tersimpan ke database:', contactMessage.id);

    // ✅ Response sukses ke frontend
    res.status(201).json({
      status: 'success',
      message: 'Pesan berhasil dikirim! Terima kasih telah menghubungi.',
      data: {
        id: contactMessage.id,
        name: contactMessage.name,
        email: contactMessage.email,
        createdAt: contactMessage.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Contact error:', error);
    next(new AppError('Gagal mengirim pesan. Silakan coba lagi.', 500));
  }
};