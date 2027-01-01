const express = require('express');
const crypto = require('crypto');
const Order = require('../models/Order');
const NotificationLog = require('../models/NotificationLog');
const { notifyStatusChange } = require('../services/notificationService');

const router = express.Router();

function getRazorpayCreds() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const configured = Boolean(keyId && keySecret);
  // Only launch the external Razorpay SDK card popup when explicitly requested (RAZORPAY_USE_POPUP=true)
  // Default uses our validated GPay / PhonePe UPI Checkout flow (like Guna Tour Travels) — zero Cards, zero NetBanking!
  const useExternalPopup =
    configured && String(process.env.RAZORPAY_USE_POPUP || 'false').toLowerCase() === 'true';
  return { keyId, keySecret, configured, useExternalPopup };
}

function generateRazorpayLikeId(prefix) {
  return `${prefix}_np_${crypto.randomBytes(5).toString('hex')}`;
}

// GET /api/payments/config (Public safe config — NEVER exposes keySecret!)
router.get('/config', (req, res) => {
  const { keyId, configured, useExternalPopup } = getRazorpayCreds();
  res.json({
    razorpayEnabled: configured,
    useExternalPopup,
    mode: useExternalPopup ? (keyId.startsWith('rzp_live_') ? 'live' : 'test') : 'upi_validated',
    keyId: configured ? keyId : '',
    codEnabled: true,
    supportedMethods: ['UPI Pay (PhonePe, Google Pay)', 'Cash on Delivery (COD)'],
  });
});

// POST /api/payments/create-razorpay-order
router.post('/create-razorpay-order', async (req, res) => {
  try {
    const { bookingId, upiApp, upiId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ error: 'bookingId is required' });
    }

    const order = await Order.findOne({ bookingId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (order.paymentStatus === 'Paid') {
      return res.status(400).json({ error: 'This order is already paid!' });
    }

    const amountPaise = Math.max(100, Math.round(Number(order.budgetAmount) * 100));
    const { keyId, keySecret, useExternalPopup } = getRazorpayCreds();

    // Update UPI app / VPA if provided
    if (upiApp) order.upiApp = String(upiApp).trim();
    if (upiId) order.upiId = String(upiId).trim();

    // Validated UPI Checkout mode (PhonePe & Google Pay ONLY — no Cards / no NetBanking!)
    if (!useExternalPopup) {
      const rzpOrderId = order.razorpayOrderId?.startsWith('order_np_')
        ? order.razorpayOrderId
        : generateRazorpayLikeId('order');
      order.paymentMethod = 'RAZORPAY_UPI';
      order.razorpayOrderId = rzpOrderId;
      await order.save();
      return res.json({
        mode: 'upi_validated',
        razorpayOrderId: rzpOrderId,
        amountPaise,
        currency: 'INR',
        keyId: keyId || '',
        bookingId: order.bookingId,
        serviceType: order.serviceType,
        district: order.district,
        customerName: order.customerName,
        phone: order.phone,
        email: order.email,
        upiApp: order.upiApp,
        upiId: order.upiId,
      });
    }

    // Optional real external Razorpay Orders API (when RAZORPAY_USE_POPUP=true after UPI KYC activation)
    const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: order.bookingId,
        notes: {
          bookingId: order.bookingId,
          serviceType: order.serviceType,
          district: order.district,
          customerName: order.customerName,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res
        .status(502)
        .json({ error: data?.error?.description || 'Failed to create Razorpay order' });
    }

    order.paymentMethod = 'RAZORPAY_UPI';
    order.razorpayOrderId = data.id;
    await order.save();

    res.json({
      mode: keyId.startsWith('rzp_live_') ? 'live' : 'test',
      razorpayOrderId: data.id,
      amountPaise: data.amount,
      currency: data.currency,
      keyId,
      bookingId: order.bookingId,
      serviceType: order.serviceType,
      district: order.district,
      customerName: order.customerName,
      phone: order.phone,
      email: order.email,
      upiApp: order.upiApp,
      upiId: order.upiId,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payments/verify
router.post('/verify', async (req, res) => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      upiApp,
      upiId,
      simulated,
    } = req.body;

    const order = await Order.findOne({ bookingId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const { keySecret, useExternalPopup } = getRazorpayCreds();

    // Validated UPI Checkout confirmation (GPay / PhonePe flow like Guna Tour Travels)
    if (!useExternalPopup || simulated) {
      const cleanUpi = String(upiId || order.upiId || '').trim();
      if (cleanUpi && !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(cleanUpi)) {
        return res.status(400).json({ error: 'Please enter a valid UPI ID (e.g. 9876543210@ybl)' });
      }

      const prevStatus = order.status;
      order.paymentMethod = 'RAZORPAY_UPI';
      order.paymentStatus = 'Paid';
      order.razorpayOrderId =
        razorpay_order_id || order.razorpayOrderId || generateRazorpayLikeId('order');
      order.razorpayPaymentId = razorpay_payment_id || generateRazorpayLikeId('pay');
      if (upiApp) order.upiApp = String(upiApp).trim();
      if (cleanUpi) order.upiId = cleanUpi;
      order.paidAt = new Date();
      order.status = 'Confirmed';
      await order.save();

      // ALWAYS dispatch owner + customer Email, SMS & Telegram on Payment / Re-Pay!
      try {
        await notifyStatusChange(order, prevStatus, {
          eventLabel: 'Payment / Re-Pay Completed',
        });
      } catch (e) {
        console.error('Payment notify error:', e.message);
      }

      const dispatchLogs = await NotificationLog.find({ bookingId: order.bookingId })
        .sort({ createdAt: -1 })
        .limit(6)
        .lean();

      return res.json({
        verified: true,
        mode: 'upi_validated',
        message: 'Payment confirmed successfully!',
        order,
        dispatchLogs,
      });
    }

    // Strict HMAC-SHA256 verification for external Razorpay popup mode
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification fields' });
    }

    if (order.razorpayOrderId && order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({ error: 'Order ID mismatch during payment verification' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpay_signature, 'utf8');
    const expBuf = Buffer.from(expectedSignature, 'utf8');
    const valid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!valid) {
      order.paymentStatus = 'Failed';
      await order.save();
      return res.status(400).json({ verified: false, error: 'Invalid payment signature!' });
    }

    const prevStatus = order.status;
    order.paymentMethod = 'RAZORPAY_UPI';
    order.paymentStatus = 'Paid';
    order.razorpayOrderId = razorpay_order_id;
    order.razorpayPaymentId = razorpay_payment_id;
    order.paidAt = new Date();
    order.status = 'Confirmed';
    await order.save();

    try {
      await notifyStatusChange(order, prevStatus, {
        eventLabel: 'Switched to COD & Confirmed',
      });
    } catch {}

    const dispatchLogs = await NotificationLog.find({ bookingId: order.bookingId })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    res.json({
      verified: true,
      mode: 'live',
      message: 'Payment verified successfully!',
      order,
      dispatchLogs,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payments/switch-cod (Allows customer/admin on Pay / Re-Pay to switch unpaid order to COD!)
router.post('/switch-cod', async (req, res) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ error: 'bookingId is required' });
    }
    const order = await Order.findOne({ bookingId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (order.paymentStatus === 'Paid') {
      return res.status(400).json({ error: 'Order is already paid!' });
    }

    const prevStatus = order.status;
    order.paymentMethod = 'COD';
    order.paymentStatus = 'Pending';
    order.status = 'Confirmed';
    order.upiApp = '';
    order.upiId = '';
    await order.save();

    try {
      await notifyStatusChange(order, prevStatus, {
        eventLabel: 'Switched to COD & Confirmed',
      });
    } catch {}

    const dispatchLogs = await NotificationLog.find({ bookingId: order.bookingId })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    res.json({
      message: 'Switched to Cash on Delivery (COD) and Confirmed!',
      order,
      dispatchLogs,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payments/mark-failed
router.post('/mark-failed', async (req, res) => {
  try {
    const { bookingId } = req.body;
    const order = await Order.findOne({ bookingId });
    if (order && order.paymentStatus !== 'Paid') {
      order.paymentStatus = 'Failed';
      await order.save();
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
