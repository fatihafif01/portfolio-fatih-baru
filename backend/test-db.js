// test-db.js
const prisma = require('./src/config/db');

async function test() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected!');
    await prisma.$disconnect();
  } catch (e) {
    console.error('❌ Connection failed:', e.message);
  }
}
test();