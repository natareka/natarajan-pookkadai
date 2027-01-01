const dns = require('dns');
const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/natarajan_pookkadai';

  // Windows Node.js c-ares fix: some networks leave Node's default DNS as 127.0.0.1,
  // which causes mongodb+srv:// lookups to fail with querySrv ECONNREFUSED.
  if (uri.startsWith('mongodb+srv://')) {
    const currentDns = dns.getServers();
    if (
      currentDns.length === 0 ||
      currentDns.every((ip) => ip === '127.0.0.1' || ip === '::1')
    ) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      console.log('🌐 Using public DNS (8.8.8.8, 1.1.1.1) for MongoDB Atlas SRV lookup');
    }
  }

  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
    return true;
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('💡 Tip: Make sure MongoDB is running locally OR paste your free MongoDB Atlas URI in server/.env');
    console.error('   See DEVELOPER_CHECKLIST.md for step-by-step setup instructions.');
    return false;
  }
}

module.exports = connectDB;
