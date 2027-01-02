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
const paymentRoutes = require('./routes/paymentRoutes');
const galleryRoutes = require('./routes/galleryRoutes');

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

// Root status page (so opening the backend URL directly doesn't show "Cannot GET /")
app.get('/', (req, res) => {
  res.send(`
    <!doctype html>
    <html>
      <head><title>Natarajan Pookkadai API</title><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
      <body style="font-family:sans-serif;background:#fffbf2;color:#881337;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:16px;text-align:center;">
        <div style="background:#fff;border:3px solid #f59e0b;border-radius:20px;padding:32px;max-width:480px;box-shadow:0 10px 30px rgba(0,0,0,.1);">
          <h1 style="margin:0 0 8px;">🌸 நடராஜன் பூக்கடை API</h1>
          <p style="color:#059669;font-weight:700;margin:0 0 12px;">✅ Backend Server is LIVE & Running!</p>
          <p style="font-size:14px;color:#374151;line-height:1.5;">
            This URL is your <b>Backend API server</b> (Node.js + MongoDB).<br/>
            To open the full website &amp; mobile app, open your <b>Frontend Static Site URL</b> (e.g. from Render Static Site / Vercel).
          </p>
          <a href="/api/health" style="display:inline-block;margin-top:12px;padding:10px 18px;border-radius:12px;background:#be123c;color:#fff;text-decoration:none;font-weight:700;">Check /api/health</a>
        </div>
      </body>
    </html>
  `);
});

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
app.use('/api/payments', paymentRoutes);
app.use('/api/gallery', galleryRoutes);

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
