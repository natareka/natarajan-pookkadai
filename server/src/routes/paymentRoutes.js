const express = require('express');
const crypto = require('crypto');
const Order = require('../models/Order');
const { notifyStatusChange } = require('../services/notificationService');

const router = express.Router();

function getRazorpayCreds() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const configured = Boolean(keyId && keySecret);
  return { keyId, keySecret, configured };
}

// GET /api/payments/config (Public safe config — NEVER exposes keySecret!)
router.get('/config', (req, res) => {
  const { keyId, configured } = getRazorpayCreds();
  res.json({
    razorpayEnabled: configured,
    mode: configured ? (keyId.startsWith('rzp_live_') ? 'live' : 'test') : 'simulation',
    keyId: configured ? keyId : '',
    codEnabled: true,
    supportedMethods: ['UPI (PhonePe, GPay, Paytm, BHIM)', 'Cards', 'NetBanking', 'Cash on Delivery (COD)'],
  });
});

// POST /api/payments/create-razorpay-order
router.post('/create-razorpay-order', async (req, res) => {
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
      return res.status(400).json({ error: 'This order is already paid!' });
    }

    // Amount in paise (server-side authoritative value from MongoDB!)
    const amountPaise = Math.max(100, Math.round(Number(order.budgetAmount) * 100));
    const { keyId, keySecret, configured } = getRazorpayCreds();

    // If Razorpay keys are not added yet, return safe simulation order so app stays testable
    if (!configured) {
      const simOrderId = `order_sim_${Date.now()}`;
      order.paymentMethod = 'RAZORPAY_UPI';
      order.razorpayOrderId = simOrderId;
      await order.save();
      return res.json({
        mode: 'simulation',
        razorpayOrderId: simOrderId,
        amountPaise,
        currency: 'INR',
        keyId: '',
        bookingId: order.bookingId,
        customerName: order.customerName,
        phone: order.phone,
        email: order.email,
      });
    }

    // Call official Razorpay Orders API
    const authHeader =
      'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');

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
      customerName: order.customerName,
      phone: order.phone,
      email: order.email,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payments/verify (HMAC-SHA256 cryptographic verification!)
router.post('/verify', async (req, res) => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      simulated,
    } = req.body;

    const order = await Order.findOne({ bookingId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const { keySecret, configured } = getRazorpayCreds();

    // Simulation mode check (only allowed when real Razorpay keys are NOT configured!)
    if (!configured && simulated) {
      const prevStatus = order.status;
      order.paymentMethod = 'RAZORPAY_UPI';
      order.paymentStatus = 'Paid';
      order.razorpayOrderId = razorpay_order_id || order.razorpayOrderId || `order_sim_${Date.now()}`;
      order.razorpayPaymentId = razorpay_payment_id || `pay_sim_${Date.now()}`;
      order.paidAt = new Date();
      order.status = 'Confirmed';
      await order.save();

      if (prevStatus !== order.status) {
        notifyStatusChange(order, prevStatus).catch(() => {});
      }

      return res.json({
        verified: true,
        mode: 'simulation',
        message: 'Test payment marked as Paid (add Razorpay keys in env for real UPI/GPay/PhonePe).',
        order,
      });
    }

    if (!configured) {
      return res.status(503).json({
        error: 'Razorpay keys are not configured on the server yet.',
      });
    }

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
    const valid =
      sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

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

    if (prevStatus !== order.status) {
      notifyStatusChange(order, prevStatus).catch(() => {});
    }

    res.json({
      verified: true,
      mode: 'live',
      message: 'Payment verified successfully!',
      order,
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
