const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      default: 'Tamil Nadu',
      trim: true,
    },
    serviceType: {
      type: String,
      default: 'marriage_decor',
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    commentTa: {
      type: String,
      default: '',
      trim: true,
      maxlength: 600,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
