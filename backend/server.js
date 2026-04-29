// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Import routes
const contactRoutes = require('./src/routes/contact.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// 🔒 MIDDLEWARE CONFIGURATION
// ============================================

// 1. CORS - HARUS ditaruh paling atas sebelum routes lain
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3001',
    '*' // Fallback untuk development
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  credentials: true,
  optionsSuccessStatus: 200
}));

// ✅ TIDAK PERLU app.options('*', cors()) di Express 5.x
// CORS middleware sudah handle preflight otomatis

// 2. Security headers dengan Helmet
app.use(helmet());

// 3. Logging dengan Morgan
app.use(morgan('dev'));

// 4. Body parser middleware (WAJIB untuk membaca JSON body)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// 🛣️ ROUTES
// ============================================

// Mount contact routes
app.use('/api/contact', contactRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Backend API is running!',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Personal Website API',
    version: '1.0.0',
    endpoints: {
      contact: 'POST /api/contact'
    }
  });
});

// ============================================
// 🚀 START SERVER
// ============================================

// Listen di 0.0.0.0 agar bisa diakses dari semua interface
app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('🚀 ========================================');
  console.log(`✅ Server running on http://0.0.0.0:${PORT}`);
  console.log(`✅ Also available at http://127.0.0.1:${PORT}`);
  console.log(`✅ Also available at http://localhost:${PORT}`);
  console.log(`📮 Contact API: http://127.0.0.1:${PORT}/api/contact`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('🚀 ========================================');
  console.log('');
});

// ============================================
// 🛑 GLOBAL ERROR HANDLERS
// ============================================

// 404 Handler - Route not found
app.use((req, res, next) => {
  res.status(404).json({
    status: 'fail',
    message: `Cannot ${req.method} ${req.originalUrl}`,
    timestamp: new Date().toISOString()
  });
});

// Global Error Handler - Handle semua error yang tidak tertangkap
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      stack: err.stack,
      error: err
    });
  } else {
    if (err.isOperational) {
      res.status(err.statusCode).json({
        status: err.status,
        message: err.message
      });
    } else {
      console.error('💥 ERROR (Production):', err);
      res.status(500).json({
        status: 'error',
        message: 'Something went wrong! Please try again later.'
      });
    }
  }
});

// ============================================
// 🛑 GRACEFUL SHUTDOWN
// ============================================

process.on('unhandledRejection', (err) => {
  console.error('💥 Unhandled Rejection:', err.message);
  console.error(err);
});

process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err.message);
  console.error(err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

// Export app untuk testing (opsional)
module.exports = app;