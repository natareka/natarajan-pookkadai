const nodemailer = require('nodemailer');
const NotificationLog = require('../models/NotificationLog');
const ShopSetting = require('../models/ShopSetting');

const SERVICE_LABELS = {
  daily_flowers: { en: 'Daily Flowers & Garlands', ta: 'தினசரி பூக்கள் & மாலைகள்' },
  marriage_decor: { en: 'Marriage Decoration', ta: 'திருமண பூ அலங்காரம்' },
  temple_festival: { en: 'Temple Festival & Garlands', ta: 'கோவில் திருவிழா அலங்காரம்' },
  house_warming: { en: 'House Warming (Grihapravesam)', ta: 'கிரகப்பிரவேசம் அலங்காரம்' },
  first_night: { en: 'First Night Bed Decoration', ta: 'முதல் இரவு பூ அலங்காரம்' },
  death_funeral: { en: 'Condolence / Funeral Garlands', ta: 'இறுதி அஞ்சலி மாலைகள்' },
  car_decor: { en: 'Wedding Car Decoration', ta: 'திருமண கார் அலங்காரம்' },
  special_garlands: { en: 'Special Silk & Rose Garlands', ta: 'சிறப்பு மாலைகள்' },
};

function getServiceLabel(key) {
  return SERVICE_LABELS[key] || { en: key, ta: key };
}

function getTransporter() {
  const host = process.env.EMAIL_HOST || 'smtp.gmail.com';
  const port = Number(process.env.EMAIL_PORT || 587);
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.EMAIL_SECURE === 'true' || port === 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
}

async function getOwnerContact() {
  try {
    const settings = await ShopSetting.findOne({ singletonKey: 'main' }).lean();
    return {
      email: settings?.ownerEmail || process.env.OWNER_EMAIL || 'owner@natarajanpookkadai.in',
      phone: settings?.ownerPhone || process.env.OWNER_PHONE || '9876543210',
      name: settings?.shopNameEn || process.env.OWNER_NAME || 'Natarajan Pookkadai',
    };
  } catch {
    return {
      email: process.env.OWNER_EMAIL || 'owner@natarajanpookkadai.in',
      phone: process.env.OWNER_PHONE || '9876543210',
      name: process.env.OWNER_NAME || 'Natarajan Pookkadai',
    };
  }
}

async function sendEmail({ to, subject, text, html, bookingId, orderId, type, recipientRole }) {
  const mode = (process.env.NOTIFICATION_MODE || 'simulation').toLowerCase();
  const finalHtml =
    html || `<pre style="font-family:sans-serif;white-space:pre-wrap;">${text}</pre>`;

  // 1) Brevo HTTPS Email API (FREE 300/day, works on Render Free port 443!)
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  if (mode === 'live' && brevoKey && to) {
    try {
      const senderEmail =
        process.env.BREVO_SENDER_EMAIL || process.env.EMAIL_USER || 'owner@natarajanpookkadai.in';
      const senderName = process.env.BREVO_SENDER_NAME || 'Natarajan Pookkadai';
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: to }],
          subject,
          htmlContent: finalHtml,
          textContent: text,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Brevo HTTP ${res.status}`);
      }
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'email',
        recipient: to,
        recipientRole: recipientRole || 'owner',
        subject,
        message: text,
        mode: 'live',
        status: 'sent',
      });
      console.log(`📧 [EMAIL SENT via Brevo] -> ${to} | ${subject}`);
      return { ok: true, mode: 'live', channel: 'email' };
    } catch (err) {
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'email',
        recipient: to,
        recipientRole: recipientRole || 'owner',
        subject,
        message: text,
        mode: 'live',
        status: 'failed',
        error: err.message,
      });
      console.error(`❌ [BREVO EMAIL FAILED] -> ${to}:`, err.message);
      return { ok: false, mode: 'live', channel: 'email', error: err.message };
    }
  }

  // 2) Resend HTTPS Email API (FREE 100/day, works on Render Free port 443!)
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (mode === 'live' && resendKey && to) {
    try {
      const fromAddr = process.env.RESEND_FROM || 'Natarajan Pookkadai <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [to],
          subject,
          html: finalHtml,
          text,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Resend HTTP ${res.status}`);
      }
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'email',
        recipient: to,
        recipientRole: recipientRole || 'owner',
        subject,
        message: text,
        mode: 'live',
        status: 'sent',
      });
      console.log(`📧 [EMAIL SENT via Resend] -> ${to} | ${subject}`);
      return { ok: true, mode: 'live', channel: 'email' };
    } catch (err) {
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'email',
        recipient: to,
        recipientRole: recipientRole || 'owner',
        subject,
        message: text,
        mode: 'live',
        status: 'failed',
        error: err.message,
      });
      console.error(`❌ [RESEND EMAIL FAILED] -> ${to}:`, err.message);
      return { ok: false, mode: 'live', channel: 'email', error: err.message };
    }
  }

  // 3) Gmail / Generic SMTP fallback (works locally; Render Free blocks outbound SMTP ports!)
  const transporter = mode === 'live' ? getTransporter() : null;

  if (mode === 'live' && transporter && to) {
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to,
        subject,
        text,
        html: finalHtml,
      });
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'email',
        recipient: to,
        recipientRole: recipientRole || 'owner',
        subject,
        message: text,
        mode: 'live',
        status: 'sent',
      });
      console.log(`📧 [EMAIL SENT] -> ${to} | ${subject}`);
      return { ok: true, mode: 'live', channel: 'email' };
    } catch (err) {
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'email',
        recipient: to,
        recipientRole: recipientRole || 'owner',
        subject,
        message: text,
        mode: 'live',
        status: 'failed',
        error: err.message,
      });
      console.error(`❌ [EMAIL FAILED] -> ${to}:`, err.message);
      return { ok: false, mode: 'live', channel: 'email', error: err.message };
    }
  }

  // Simulation mode (safe free default before paid/SMTP keys are added)
  await NotificationLog.create({
    bookingId: bookingId || 'SYSTEM',
    orderId,
    type,
    channel: 'email',
    recipient: to || 'owner@natarajanpookkadai.in',
    recipientRole: recipientRole || 'owner',
    subject,
    message: text,
    mode: 'simulation',
    status: 'simulated',
  });
  console.log(`📧 [EMAIL SIMULATED] -> ${to} | ${subject}`);
  return { ok: true, mode: 'simulation', channel: 'email' };
}

async function sendSMS({ to, message, bookingId, orderId, type, recipientRole }) {
  const mode = (process.env.NOTIFICATION_MODE || 'simulation').toLowerCase();
  const provider = (process.env.SMS_PROVIDER || 'none').toLowerCase();
  const cleanPhone = String(to || '').replace(/[^\d+]/g, '');

  if (mode === 'live' && provider === 'fast2sms' && process.env.FAST2SMS_API_KEY) {
    try {
      const mobile10 = cleanPhone.replace(/^\+?91/, '').slice(-10);
      const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: 'q',
          message,
          language: 'english',
          flash: 0,
          numbers: mobile10,
        }),
      });
      const data = await response.json();
      if (!response.ok || data.return === false) {
        throw new Error(data.message || `Fast2SMS HTTP ${response.status}`);
      }
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'sms',
        recipient: mobile10,
        recipientRole: recipientRole || 'owner',
        subject: 'Fast2SMS Alert',
        message,
        mode: 'live',
        status: 'sent',
      });
      console.log(`📱 [SMS SENT via Fast2SMS] -> ${mobile10}`);
      return { ok: true, mode: 'live', channel: 'sms' };
    } catch (err) {
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'sms',
        recipient: cleanPhone,
        recipientRole: recipientRole || 'owner',
        subject: 'Fast2SMS Alert',
        message,
        mode: 'live',
        status: 'failed',
        error: err.message,
      });
      console.error(`❌ [SMS FAILED Fast2SMS] -> ${cleanPhone}:`, err.message);
      return { ok: false, mode: 'live', channel: 'sms', error: err.message };
    }
  }

  if (
    mode === 'live' &&
    provider === 'twilio' &&
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  ) {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const token = process.env.TWILIO_AUTH_TOKEN;
      const toFormatted = cleanPhone.startsWith('+') ? cleanPhone : `+91${cleanPhone.slice(-10)}`;
      const body = new URLSearchParams({
        To: toFormatted,
        From: process.env.TWILIO_FROM_NUMBER,
        Body: message,
      });
      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `Twilio HTTP ${response.status}`);
      }
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'sms',
        recipient: toFormatted,
        recipientRole: recipientRole || 'owner',
        subject: 'Twilio SMS Alert',
        message,
        mode: 'live',
        status: 'sent',
      });
      console.log(`📱 [SMS SENT via Twilio] -> ${toFormatted}`);
      return { ok: true, mode: 'live', channel: 'sms' };
    } catch (err) {
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'sms',
        recipient: cleanPhone,
        recipientRole: recipientRole || 'owner',
        subject: 'Twilio SMS Alert',
        message,
        mode: 'live',
        status: 'failed',
        error: err.message,
      });
      console.error(`❌ [SMS FAILED Twilio] -> ${cleanPhone}:`, err.message);
      return { ok: false, mode: 'live', channel: 'sms', error: err.message };
    }
  }

  // Simulation mode (logs every SMS cleanly for testing!)
  await NotificationLog.create({
    bookingId: bookingId || 'SYSTEM',
    orderId,
    type,
    channel: 'sms',
    recipient: cleanPhone || '9876543210',
    recipientRole: recipientRole || 'owner',
    subject: 'SMS Alert (Simulated)',
    message,
    mode: 'simulation',
    status: 'simulated',
  });
  console.log(`📱 [SMS SIMULATED] -> ${cleanPhone} | ${message}`);
  return { ok: true, mode: 'simulation', channel: 'sms' };
}

/**
 * FREE Instant Telegram Bot Alert (₹0 forever, zero DLT registration!)
 * Supports single Chat ID, Telegram Group ID, or comma-separated Chat IDs.
 */
async function sendTelegram({ message, bookingId, orderId, type }) {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatIdsRaw = (process.env.TELEGRAM_CHAT_ID || '').trim();

  if (!token || !chatIdsRaw) {
    await NotificationLog.create({
      bookingId: bookingId || 'SYSTEM',
      orderId,
      type,
      channel: 'telegram',
      recipient: 'owner-telegram',
      recipientRole: 'owner',
      subject: 'Telegram Alert (Not Configured)',
      message,
      mode: 'simulation',
      status: 'simulated',
    });
    return { ok: true, mode: 'simulation', channel: 'telegram' };
  }

  const chatIds = chatIdsRaw
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  let anyOk = false;
  let lastError = '';

  for (const chatId of chatIds) {
    try {
      const response = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            disable_web_page_preview: true,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.description || `Telegram HTTP ${response.status}`);
      }
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'telegram',
        recipient: chatId,
        recipientRole: 'owner',
        subject: 'Telegram Owner Alert',
        message,
        mode: 'live',
        status: 'sent',
      });
      console.log(`✈️ [TELEGRAM SENT] -> ${chatId}`);
      anyOk = true;
    } catch (err) {
      lastError = err.message;
      await NotificationLog.create({
        bookingId: bookingId || 'SYSTEM',
        orderId,
        type,
        channel: 'telegram',
        recipient: chatId,
        recipientRole: 'owner',
        subject: 'Telegram Owner Alert',
        message,
        mode: 'live',
        status: 'failed',
        error: err.message,
      });
      console.error(`❌ [TELEGRAM FAILED] -> ${chatId}:`, err.message);
    }
  }

  return { ok: anyOk, mode: 'live', channel: 'telegram', error: anyOk ? '' : lastError };
}

function buildHtmlEmail({ badge, title, lines, highlight }) {
  const rows = lines
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #f3e8d8;color:#7c2d12;font-weight:600;">${k}</td><td style="padding:8px 12px;border-bottom:1px solid #f3e8d8;color:#1f2937;">${v}</td></tr>`
    )
    .join('');
  return `
  <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:580px;margin:0 auto;border:2px solid #f59e0b;border-radius:16px;overflow:hidden;background:#fffbf5;">
    <div style="background:linear-gradient(135deg,#9a031e,#e36414,#f59e0b);color:#fff;padding:20px 24px;text-align:center;">
      <div style="display:inline-block;background:rgba(255,255,255,0.2);padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:0.5px;">${badge}</div>
      <h2 style="margin:10px 0 4px;font-size:22px;">நடராஜன் பூக்கடை | Natarajan Pookkadai</h2>
      <p style="margin:0;font-size:14px;opacity:0.95;">${title}</p>
    </div>
    <div style="padding:20px 24px;">
      ${highlight ? `<div style="background:#fef3c7;border-left:4px solid #d97706;padding:12px 14px;border-radius:8px;margin-bottom:16px;color:#92400e;font-weight:600;">${highlight}</div>` : ''}
      <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden;">${rows}</table>
      <p style="margin-top:18px;font-size:12px;color:#6b7280;text-align:center;">
        Automated alert from Natarajan Pookkadai (55 Years Legacy • All Over Tamil Nadu)
      </p>
    </div>
  </div>`;
}

function formatDateReadable(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

async function notifyNewBooking(order) {
  const owner = await getOwnerContact();
  const svc = getServiceLabel(order.serviceType);
  const dateStr = formatDateReadable(order.eventDate);

  const ownerText = `NEW BOOKING ALERT - Natarajan Pookkadai\nBooking ID: ${order.bookingId}\nService: ${svc.en} (${svc.ta})\nCustomer: ${order.customerName} (${order.phone})\nEvent Date: ${dateStr} at ${order.eventTime}\nLocation: ${order.address}, ${order.district}\nAmount: Rs.${order.budgetAmount}\nAutomatic 3, 2, 1 day reminders scheduled!`;

  await sendEmail({
    to: owner.email,
    subject: `🌸 New Booking [${order.bookingId}] - ${svc.en} on ${dateStr}`,
    text: ownerText,
    html: buildHtmlEmail({
      badge: 'NEW ORDER RECEIVED',
      title: 'புதிய பூ ஆர்டர் முன்பதிவு வந்துள்ளது!',
      highlight: `Automatic owner alerts are scheduled 3 days, 2 days & 1 day before ${dateStr}.`,
      lines: [
        ['Booking ID', order.bookingId],
        ['Service', `${svc.en} / ${svc.ta}`],
        ['Customer', `${order.customerName}`],
        ['Phone', order.phone],
        ['Event Date & Time', `${dateStr} • ${order.eventTime}`],
        ['District', order.district],
        ['Venue Address', order.address],
        ['Package / Qty', `${order.packageName} (Qty: ${order.quantity})`],
        ['Estimated Amount', `₹${order.budgetAmount}`],
      ],
    }),
    bookingId: order.bookingId,
    orderId: order._id,
    type: 'new_booking',
    recipientRole: 'owner',
  });

  await sendSMS({
    to: owner.phone,
    message: `Natarajan Pookkadai NEW ORDER ${order.bookingId}: ${svc.en} for ${order.customerName} (${order.phone}) on ${dateStr} ${order.eventTime} at ${order.district}.`,
    bookingId: order.bookingId,
    orderId: order._id,
    type: 'new_booking',
    recipientRole: 'owner',
  });

  await sendTelegram({
    message:
      `🌸 NEW ORDER — நடராஜன் பூக்கடை\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `🆔 Booking ID: ${order.bookingId}\n` +
      `💐 Service: ${svc.en} (${svc.ta})\n` +
      `👤 Customer: ${order.customerName}\n` +
      `📞 Phone: ${order.phone}\n` +
      `📅 Date: ${dateStr} • ${order.eventTime}\n` +
      `📍 Venue: ${order.address}, ${order.district}\n` +
      `💰 Amount: ₹${order.budgetAmount} (${order.paymentMethod === 'RAZORPAY_UPI' ? 'UPI/Razorpay' : 'COD'} • ${order.paymentStatus || 'Pending'})\n` +
      `⏰ Auto 3, 2 & 1 day reminders scheduled!`,
    bookingId: order.bookingId,
    orderId: order._id,
    type: 'new_booking',
  });

  // Also send confirmation to customer
  if (order.email) {
    await sendEmail({
      to: order.email,
      subject: `✅ Booking Received [${order.bookingId}] - Natarajan Pookkadai`,
      text: `Vanakkam ${order.customerName},\nYour booking ${order.bookingId} for ${svc.en} on ${dateStr} (${order.eventTime}) has been received! Status: Pending.\nOur team (RajKumar / TamilDeva) will confirm shortly.\nThank you - Natarajan Pookkadai`,
      html: buildHtmlEmail({
        badge: 'BOOKING RECEIVED',
        title: `வணக்கம் ${order.customerName}! உங்கள் ஆர்டர் பெறப்பட்டது.`,
        highlight: `Your Booking ID: ${order.bookingId} — Keep this ID to track or cancel your order.`,
        lines: [
          ['Service', `${svc.en} / ${svc.ta}`],
          ['Event Date', `${dateStr} • ${order.eventTime}`],
          ['District & Venue', `${order.district} - ${order.address}`],
          ['Status', order.status],
          ['Shop Contact', owner.phone],
        ],
      }),
      bookingId: order.bookingId,
      orderId: order._id,
      type: 'new_booking',
      recipientRole: 'customer',
    });
  }

  await sendSMS({
    to: order.phone,
    message: `Vanakkam ${order.customerName}, Natarajan Pookkadai received booking ${order.bookingId} for ${dateStr}. Status: Pending. Call ${owner.phone} for help.`,
    bookingId: order.bookingId,
    orderId: order._id,
    type: 'new_booking',
    recipientRole: 'customer',
  });
}

async function notifyStatusChange(order, previousStatus, options = {}) {
  const owner = await getOwnerContact();
  const svc = getServiceLabel(order.serviceType);
  const dateStr = formatDateReadable(order.eventDate);
  const eventLabel = options.eventLabel || `Order ${order.status}`;
  const payLabel = `${order.paymentMethod === 'RAZORPAY_UPI' ? 'UPI / Razorpay' : 'COD'} • ${order.paymentStatus || 'Pending'}`;

  let type = 'booking_confirmed';
  if (order.status === 'Cancelled') type = 'booking_cancelled';
  if (order.status === 'Delivered') type = 'order_delivered';

  const statusEmoji =
    order.status === 'Confirmed'
      ? '✅'
      : order.status === 'Delivered'
        ? '🌺'
        : order.status === 'Cancelled'
          ? '❌'
          : '⏳';

  const ownerMsg =
    `Natarajan Pookkadai [${eventLabel}] ${order.bookingId} (${svc.en}, ${dateStr} ${order.eventTime}) | ` +
    `Customer: ${order.customerName} (${order.phone}) | Status: ${previousStatus} -> ${order.status} | ` +
    `Payment: ${payLabel} | Amount: Rs.${order.budgetAmount}` +
    `${order.cancelReason ? ' | Reason: ' + order.cancelReason : ''}`;

  const customerMsg =
    `Vanakkam ${order.customerName}, Natarajan Pookkadai update for ${order.bookingId} (${svc.en}, ${dateStr}): ` +
    `${eventLabel}. Status: ${order.status}. Payment: ${payLabel}. ` +
    `${order.status === 'Delivered' ? 'Thank you! Please share a review.' : `Call ${owner.phone} for help.`}`;

  const emailLines = [
    ['Booking ID', order.bookingId],
    ['Update', eventLabel],
    ['Service', `${svc.en} / ${svc.ta}`],
    ['Customer', `${order.customerName} (${order.phone})`],
    ['Event Date & Time', `${dateStr} • ${order.eventTime}`],
    ['District & Venue', `${order.district} - ${order.address}`],
    ['Order Status', `${previousStatus} → ${order.status}`],
    ['Payment', `${payLabel} (₹${order.budgetAmount})`],
    ...(order.razorpayPaymentId ? [['Payment Ref', order.razorpayPaymentId]] : []),
    ...(order.cancelReason ? [['Cancel Reason', order.cancelReason]] : []),
  ];

  const tasks = [
    // Owner SMS
    sendSMS({
      to: owner.phone,
      message: ownerMsg,
      bookingId: order.bookingId,
      orderId: order._id,
      type,
      recipientRole: 'owner',
    }),
    // Owner Email
    sendEmail({
      to: owner.email,
      subject: `${statusEmoji} ${eventLabel} [${order.bookingId}] - ${svc.en}`,
      text: ownerMsg,
      html: buildHtmlEmail({
        badge: eventLabel.toUpperCase(),
        title: `ஆர்டர் நிலை புதுப்பிப்பு (${order.status})`,
        highlight: `Customer: ${order.customerName} (${order.phone}) • Payment: ${payLabel}`,
        lines: emailLines,
      }),
      bookingId: order.bookingId,
      orderId: order._id,
      type,
      recipientRole: 'owner',
    }),
    // Owner Telegram
    sendTelegram({
      message:
        `${statusEmoji} ${eventLabel.toUpperCase()} — நடராஜன் பூக்கடை\n` +
        `🆔 ${order.bookingId} (${svc.en})\n` +
        `👤 ${order.customerName} • ${order.phone}\n` +
        `📅 Event: ${dateStr} ${order.eventTime} • ${order.district}\n` +
        `📌 Status: ${previousStatus} → ${order.status}\n` +
        `💳 Payment: ${payLabel} (₹${order.budgetAmount})` +
        `${order.razorpayPaymentId ? `\n🔖 Ref: ${order.razorpayPaymentId}` : ''}` +
        `${order.cancelReason ? `\n❌ Reason: ${order.cancelReason}` : ''}`,
      bookingId: order.bookingId,
      orderId: order._id,
      type,
    }),
  ];

  // Customer SMS
  if (order.phone) {
    tasks.push(
      sendSMS({
        to: order.phone,
        message: customerMsg,
        bookingId: order.bookingId,
        orderId: order._id,
        type,
        recipientRole: 'customer',
      })
    );
  }

  // Customer Email (now sent for Re-Pay, Confirm, Cancel, AND Delivered!)
  if (order.email) {
    tasks.push(
      sendEmail({
        to: order.email,
        subject: `${statusEmoji} ${eventLabel} [${order.bookingId}] - Natarajan Pookkadai`,
        text: customerMsg,
        html: buildHtmlEmail({
          badge: eventLabel.toUpperCase(),
          title: `வணக்கம் ${order.customerName}! ${eventLabel}`,
          highlight:
            order.status === 'Delivered'
              ? 'உங்கள் பூக்கள் வெற்றிகரமாக வழங்கப்பட்டது! தயவுசெய்து மதிப்புரை பகிரவும். 🙏'
              : order.status === 'Cancelled'
                ? `உங்கள் ஆர்டர் ரத்து செய்யப்பட்டது. உதவிக்கு: ${owner.phone}`
                : `Status: ${order.status} • Payment: ${payLabel}`,
          lines: emailLines,
        }),
        bookingId: order.bookingId,
        orderId: order._id,
        type,
        recipientRole: 'customer',
      })
    );
  }

  await Promise.all(tasks);
}

async function sendOwnerDayReminder(order, daysBefore) {
  const owner = await getOwnerContact();
  const svc = getServiceLabel(order.serviceType);
  const dateStr = formatDateReadable(order.eventDate);
  const type =
    daysBefore === 3
      ? 'reminder_3day'
      : daysBefore === 2
        ? 'reminder_2day'
        : 'reminder_1day';

  const urgency =
    daysBefore === 1
      ? 'URGENT - TOMORROW! (நாளை நிகழ்ச்சி!)'
      : daysBefore === 2
        ? '2 DAYS LEFT (இன்னும் 2 நாட்கள்)'
        : '3 DAYS ADVANCE ALERT (இன்னும் 3 நாட்கள்)';

  const smsMsg = `REMINDER (${daysBefore} DAY${daysBefore > 1 ? 'S' : ''} LEFT): Natarajan Pookkadai order ${order.bookingId} - ${svc.en} for ${order.customerName} (${order.phone}) on ${dateStr} ${order.eventTime}, ${order.district}. Prepare fresh flowers!`;

  const emailRes = await sendEmail({
    to: owner.email,
    subject: `⏰ ${daysBefore}-Day Reminder [${order.bookingId}] - ${svc.en} (${dateStr})`,
    text: `${urgency}\n\nBooking ID: ${order.bookingId}\nService: ${svc.en} (${svc.ta})\nCustomer: ${order.customerName} (${order.phone})\nEvent Date: ${dateStr} at ${order.eventTime}\nVenue: ${order.address}, ${order.district}\nAmount: Rs.${order.budgetAmount}\nNotes: ${order.notes || 'None'}`,
    html: buildHtmlEmail({
      badge: `${daysBefore}-DAY AUTO REMINDER`,
      title: urgency,
      highlight: `Prepare fresh flowers, garlands & team for ${order.district} delivery on ${dateStr} at ${order.eventTime}!`,
      lines: [
        ['Booking ID', order.bookingId],
        ['Service', `${svc.en} / ${svc.ta}`],
        ['Customer', `${order.customerName} (${order.phone})`],
        ['Event Date & Time', `${dateStr} • ${order.eventTime}`],
        ['District', order.district],
        ['Venue Address', order.address],
        ['Status', order.status],
        ['Notes', order.notes || 'Standard fresh floral arrangement'],
      ],
    }),
    bookingId: order.bookingId,
    orderId: order._id,
    type,
    recipientRole: 'owner',
  });

  const smsRes = await sendSMS({
    to: owner.phone,
    message: smsMsg,
    bookingId: order.bookingId,
    orderId: order._id,
    type,
    recipientRole: 'owner',
  });

  const telegramRes = await sendTelegram({
    message:
      `⏰ ${daysBefore}-DAY REMINDER — நடராஜன் பூக்கடை\n` +
      `${urgency}\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `🆔 Booking ID: ${order.bookingId}\n` +
      `💐 Service: ${svc.en} (${svc.ta})\n` +
      `👤 Customer: ${order.customerName} (${order.phone})\n` +
      `📅 Event: ${dateStr} • ${order.eventTime}\n` +
      `📍 Venue: ${order.address}, ${order.district}\n` +
      `💰 Amount: ₹${order.budgetAmount} (${order.paymentStatus || 'Pending'})\n` +
      `📝 Notes: ${order.notes || 'Standard fresh flowers'}`,
    bookingId: order.bookingId,
    orderId: order._id,
    type,
  });

  return { emailRes, smsRes, telegramRes };
}

module.exports = {
  SERVICE_LABELS,
  getServiceLabel,
  getOwnerContact,
  sendEmail,
  sendSMS,
  sendTelegram,
  notifyNewBooking,
  notifyStatusChange,
  sendOwnerDayReminder,
};
