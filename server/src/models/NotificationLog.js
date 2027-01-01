const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    type: {
      type: String,
      enum: [
        'new_booking',
        'booking_confirmed',
        'booking_cancelled',
        'order_delivered',
        'reminder_3day',
        'reminder_2day',
        'reminder_1day',
        'manual_test',
      ],
      required: true,
    },
    channel: {
      type: String,
      enum: ['email', 'sms', 'telegram'],
      required: true,
    },
    recipient: { type: String, required: true },
    recipientRole: {
      type: String,
      enum: ['owner', 'customer'],
      default: 'owner',
    },
    subject: { type: String, default: '' },
    message: { type: String, required: true },
    mode: {
      type: String,
      enum: ['simulation', 'live'],
      default: 'simulation',
    },
    status: {
      type: String,
      enum: ['sent', 'simulated', 'failed'],
      default: 'simulated',
    },
    error: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NotificationLog', notificationLogSchema);
