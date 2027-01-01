require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const { startReminderScheduler } = require('./services/reminderScheduler');

const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const offerRoutes = require('./routes/offerRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// Middleware
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploads (for circular family portraits: Natarajan, RajKumar, TamilDeva)
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    app: 'Natarajan Pookkadai API (நடராஜன் பூக்கடை)',
    notificationMode: process.env.NOTIFICATION_MODE || 'simulation',
    time: new Date().toISOString(),
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.originalUrl}` });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

const PORT = Number(process.env.PORT || 5000);

async function start() {
  const dbConnected = await connectDB();
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🌺 நடராஜன் பூக்கடை (Natarajan Pookkadai) Backend`);
    console.log(`🚀 Server running at: http://localhost:${PORT}`);
    console.log(`📨 Notification Mode: ${process.env.NOTIFICATION_MODE || 'simulation'}`);
    console.log(`=======================================================`);
    if (dbConnected) {
      startReminderScheduler();
    } else {
      console.log('ℹ️  Reminder scheduler paused until MongoDB is connected.');
    }
  });
}

start();
