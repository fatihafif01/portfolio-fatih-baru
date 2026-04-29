// src/config/db.js
const { PrismaClient } = require('@prisma/client');

// Buat instance Prisma Client (singleton pattern)
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error']
});

// Export agar bisa di-import di controller
module.exports = prisma;