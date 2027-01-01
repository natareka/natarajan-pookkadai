const express = require('express');
const Order = require('../models/Order');
const Offer = require('../models/Offer');
const { protectAdmin } = require('../middleware/auth');
const {
  notifyNewBooking,
  notifyStatusChange,
  sendOwnerDayReminder,
} = require('../services/notificationService');
const { getDaysUntilEventIST } = require('../services/reminderScheduler');

const router = express.Router();

const BASE_PRICES = {
  daily_flowers: 350,
  marriage_decor: 25000,
  temple_festival: 12000,
  house_warming: 8500,
  first_night: 4500,
  death_funeral: 3500,
  car_decor: 3800,
  special_garlands: 1800,
};

function generateBookingId() {
  const num = Math.floor(100000 + Math.random() * 900000);
  const year = new Date().getFullYear().toString().slice(-2);
  return `NP${year}-${num}`;
}

// POST /api/orders (Public - Customer Booking)
router.post('/', async (req, res) => {
  try {
    const {
      customerName,
      phone,
      email,
      serviceType,
      packageName,
      eventDate,
      eventTime,
      district,
      address,
      quantity = 1,
      budgetAmount,
      offerCode,
      notes,
      paymentMethod = 'COD',
    } = req.body;

    if (!customerName || !phone || !serviceType || !eventDate || !district || !address) {
      return res.status(400).json({ error: 'Please fill all required booking fields.' });
    }

    const validPaymentMethod = paymentMethod === 'RAZORPAY_UPI' ? 'RAZORPAY_UPI' : 'COD';
    // COD bookings are immediately Confirmed (cash collected at delivery).
    // UPI bookings start Pending until payment is finalized via Razorpay/UPI.
    const initialStatus = validPaymentMethod === 'COD' ? 'Confirmed' : 'Pending';

    const basePrice =
      Number(budgetAmount) > 0
        ? Number(budgetAmount)
        : (BASE_PRICES[serviceType] || 2000) * Math.max(1, Number(quantity) || 1);

    let discountApplied = 0;
    let appliedOffer = '';
    if (offerCode) {
      const offer = await Offer.findOne({
        code: offerCode.toUpperCase().trim(),
        isActive: true,
      });
      if (offer) {
        discountApplied = Math.round((basePrice * offer.discountPercent) / 100);
        appliedOffer = offer.code;
      }
    }

    const finalAmount = Math.max(0, basePrice - discountApplied);
    const bookingId = generateBookingId();

    const order = await Order.create({
      bookingId,
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: (email || '').trim().toLowerCase(),
      serviceType,
      packageName: packageName || 'Standard Fresh Package',
      eventDate: new Date(eventDate),
      eventTime: eventTime || '06:00 AM',
      district,
      address: address.trim(),
      quantity: Math.max(1, Number(quantity) || 1),
      budgetAmount: finalAmount,
      offerCode: appliedOffer,
      discountApplied,
      notes: (notes || '').trim(),
      status: initialStatus,
      paymentMethod: validPaymentMethod,
      paymentStatus: 'Pending',
      upiApp: req.body.upiApp || '',
      upiId: req.body.upiId || '',
    });

    // Fire instant owner & customer alerts (await briefly for COD so UI shows live Dispatch Log!)
    let dispatchLogs = [];
    if (validPaymentMethod === 'COD') {
      try {
        await notifyNewBooking(order);
        const NotificationLog = require('../models/NotificationLog');
        dispatchLogs = await NotificationLog.find({ bookingId: order.bookingId })
          .sort({ createdAt: -1 })
          .limit(6)
          .lean();
      } catch (e) {
        console.error('New booking notify error:', e.message);
      }
    } else {
      notifyNewBooking(order).catch((e) => console.error('New booking notify error:', e.message));
    }

    // If customer booked only 1, 2, or 3 days ahead, immediately alert owner too!
    const daysLeft = getDaysUntilEventIST(order.eventDate);
    if (daysLeft === 3 || daysLeft === 2 || daysLeft === 1) {
      sendOwnerDayReminder(order, daysLeft)
        .then(async () => {
          order.remindersSent[`day${daysLeft}`] = true;
          order.remindersSent[`day${daysLeft}At`] = new Date();
          await order.save();
        })
        .catch((e) => console.error('Immediate reminder error:', e.message));
    }

    res.status(201).json({
      message: 'Booking created successfully!',
      order,
      daysUntilEvent: daysLeft,
      dispatchLogs,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/orders/track?query=NP26-123456 or phone number (Public)
router.get('/track', async (req, res) => {
  try {
    const query = String(req.query.query || '').trim();
    if (!query) {
      return res.status(400).json({ error: 'Enter Booking ID or Phone Number' });
    }

    const orders = await Order.find({
      $or: [
        { bookingId: new RegExp(`^${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
        { phone: new RegExp(query.replace(/[^\d]/g, '').slice(-10) || query, 'i') },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20);

    const enriched = orders.map((o) => ({
      ...o.toObject(),
      daysUntilEvent: getDaysUntilEventIST(o.eventDate),
    }));

    res.json({ orders: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/orders/cancel-by-customer/:bookingId (Public with phone verification)
router.patch('/cancel-by-customer/:bookingId', async (req, res) => {
  try {
    const { phone, reason } = req.body;
    const order = await Order.findOne({ bookingId: req.params.bookingId });
    if (!order) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const cleanInputPhone = String(phone || '').replace(/[^\d]/g, '').slice(-10);
    const cleanOrderPhone = String(order.phone || '').replace(/[^\d]/g, '').slice(-10);
    if (!cleanInputPhone || cleanInputPhone !== cleanOrderPhone) {
      return res.status(403).json({ error: 'Phone number does not match this booking' });
    }

    if (order.status === 'Delivered') {
      return res.status(400).json({ error: 'Delivered orders cannot be cancelled' });
    }
    if (order.status === 'Cancelled') {
      return res.status(400).json({ error: 'Order is already cancelled' });
    }

    const prevStatus = order.status;
    order.status = 'Cancelled';
    order.cancelReason = reason || 'Cancelled by customer online';
    order.cancelledBy = 'customer';
    await order.save();

    notifyStatusChange(order, prevStatus).catch(() => {});
    res.json({ message: 'Order cancelled successfully', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders (Admin only)
router.get('/', protectAdmin, async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (search) {
      const rx = new RegExp(search.trim(), 'i');
      filter.$or = [
        { bookingId: rx },
        { customerName: rx },
        { phone: rx },
        { district: rx },
      ];
    }

    const orders = await Order.find(filter).sort({ eventDate: 1, createdAt: -1 });
    const enriched = orders.map((o) => ({
      ...o.toObject(),
      daysUntilEvent: getDaysUntilEventIST(o.eventDate),
    }));

    const summary = {
      total: await Order.countDocuments(),
      pending: await Order.countDocuments({ status: 'Pending' }),
      confirmed: await Order.countDocuments({ status: 'Confirmed' }),
      inProgress: await Order.countDocuments({ status: 'In Progress' }),
      delivered: await Order.countDocuments({ status: 'Delivered' }),
      cancelled: await Order.countDocuments({ status: 'Cancelled' }),
      upcomingAlerts: enriched.filter(
        (o) =>
          ['Pending', 'Confirmed', 'In Progress'].includes(o.status) &&
          o.daysUntilEvent >= 0 &&
          o.daysUntilEvent <= 3
      ).length,
    };

    res.json({ orders: enriched, summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/orders/:id/status (Admin only)
router.patch('/:id/status', protectAdmin, async (req, res) => {
  try {
    const { status, cancelReason } = req.body;
    const allowed = ['Pending', 'Confirmed', 'In Progress', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const prevStatus = order.status;
    order.status = status;
    if (status === 'Cancelled') {
      order.cancelReason = cancelReason || 'Cancelled by shop admin';
      order.cancelledBy = 'admin';
    }
    await order.save();

    if (prevStatus !== status) {
      notifyStatusChange(order, prevStatus).catch(() => {});
    }

    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/orders/:id (Admin only)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
