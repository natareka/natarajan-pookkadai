const express = require('express');
const NotificationLog = require('../models/NotificationLog');
const Order = require('../models/Order');
const { protectAdmin } = require('../middleware/auth');
const { runReminderCheck, getDaysUntilEventIST } = require('../services/reminderScheduler');
const { sendEmail, sendSMS, sendTelegram, getOwnerContact } = require('../services/notificationService');

const router = express.Router();

// GET /api/notifications/status (Public safe summary)
router.get('/status', (req, res) => {
  res.json({
    mode: process.env.NOTIFICATION_MODE || 'simulation',
    smsProvider: process.env.SMS_PROVIDER || 'none',
    emailConfigured: Boolean(
      process.env.BREVO_API_KEY ||
        process.env.RESEND_API_KEY ||
        (process.env.EMAIL_USER && process.env.EMAIL_PASS)
    ),
    telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    cronSchedule: process.env.REMINDER_CRON || '0 8 * * *',
    timezone: process.env.REMINDER_TIMEZONE || 'Asia/Kolkata',
  });
});

// GET /api/notifications/logs (Admin only)
router.get('/logs', protectAdmin, async (req, res) => {
  try {
    const logs = await NotificationLog.find().sort({ createdAt: -1 }).limit(100);
    const activeOrders = await Order.find({
      status: { $in: ['Pending', 'Confirmed', 'In Progress'] },
    }).sort({ eventDate: 1 });

    const upcoming = activeOrders
      .map((o) => ({
        _id: o._id,
        bookingId: o.bookingId,
        customerName: o.customerName,
        phone: o.phone,
        serviceType: o.serviceType,
        eventDate: o.eventDate,
        eventTime: o.eventTime,
        district: o.district,
        status: o.status,
        daysUntilEvent: getDaysUntilEventIST(o.eventDate),
        remindersSent: o.remindersSent,
      }))
      .filter((o) => o.daysUntilEvent >= 0 && o.daysUntilEvent <= 10);

    res.json({
      logs,
      upcoming,
      config: {
        mode: process.env.NOTIFICATION_MODE || 'simulation',
        smsProvider: process.env.SMS_PROVIDER || 'none',
        emailConfigured: Boolean(
      process.env.BREVO_API_KEY ||
        process.env.RESEND_API_KEY ||
        (process.env.EMAIL_USER && process.env.EMAIL_PASS)
    ),
        telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
        cronSchedule: process.env.REMINDER_CRON || '0 8 * * *',
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/notifications/run-reminders (Admin manually triggers 3-2-1 check)
router.post('/run-reminders', protectAdmin, async (req, res) => {
  try {
    const result = await runReminderCheck('admin-manual');
    res.json({ message: 'Reminder check executed!', result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/notifications/test (Admin sends test Email & SMS to owner)
router.post('/test', protectAdmin, async (req, res) => {
  try {
    const owner = await getOwnerContact();
    const toEmail = req.body.email || owner.email;
    const toPhone = req.body.phone || owner.phone;

    // Run Email, SMS & Telegram in parallel so a slow/blocked SMTP port never blocks Telegram or SMS!
    const [emailRes, smsRes, telegramRes] = await Promise.all([
      sendEmail({
        to: toEmail,
        subject: '🌸 Test Alert - Natarajan Pookkadai Automation Working!',
        text: `Vanakkam ${owner.name}! Your automated Email reminder system for Natarajan Pookkadai is working properly. You will receive 3-day, 2-day & 1-day alerts before every customer event.`,
        bookingId: 'TEST-ALERT',
        type: 'manual_test',
        recipientRole: 'owner',
      }),
      sendSMS({
        to: toPhone,
        message: `TEST ALERT from Natarajan Pookkadai: Your 3-2-1 day automatic SMS reminder system is active!`,
        bookingId: 'TEST-ALERT',
        type: 'manual_test',
        recipientRole: 'owner',
      }),
      sendTelegram({
        message:
          `🌸 TEST ALERT — நடராஜன் பூக்கடை\n` +
          `✅ Your FREE Telegram Bot instant alert system is LIVE!\n` +
          `You will automatically receive alerts for:\n` +
          `• Every new booking & cancellation\n` +
          `• Payment confirmations (UPI/GPay/PhonePe)\n` +
          `• 3 days, 2 days & 1 day before every event!`,
        bookingId: 'TEST-ALERT',
        type: 'manual_test',
      }),
    ]);

    res.json({
      message: 'Test alerts processed!',
      mode: process.env.NOTIFICATION_MODE || 'simulation',
      emailRes,
      smsRes,
      telegramRes,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
