const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    serviceType: {
      type: String,
      enum: [
        'daily_flowers',
        'marriage_decor',
        'temple_festival',
        'house_warming',
        'first_night',
        'death_funeral',
        'car_decor',
        'special_garlands',
      ],
      required: true,
    },
    packageName: {
      type: String,
      default: 'Standard Package',
    },
    eventDate: {
      type: Date,
      required: [true, 'Event / Delivery date is required'],
      index: true,
    },
    eventTime: {
      type: String,
      default: '06:00 AM',
    },
    district: {
      type: String,
      required: [true, 'Tamil Nadu district is required'],
      default: 'Chennai',
    },
    address: {
      type: String,
      required: [true, 'Venue / delivery address is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    budgetAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    offerCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    discountApplied: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'In Progress', 'Delivered', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['RAZORPAY_UPI', 'COD'],
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
      index: true,
    },
    razorpayOrderId: {
      type: String,
      default: '',
    },
    razorpayPaymentId: {
      type: String,
      default: '',
    },
    upiApp: {
      type: String,
      default: '',
    },
    upiId: {
      type: String,
      default: '',
    },
    paidAt: {
      type: Date,
      default: null,
    },
    cancelReason: {
      type: String,
      default: '',
    },
    cancelledBy: {
      type: String,
      enum: ['', 'customer', 'admin'],
      default: '',
    },
    // Tracks which automatic owner reminders have been sent (prevents duplicates!)
    remindersSent: {
      day3: { type: Boolean, default: false },
      day2: { type: Boolean, default: false },
      day1: { type: Boolean, default: false },
      day3At: { type: Date, default: null },
      day2At: { type: Date, default: null },
      day1At: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
