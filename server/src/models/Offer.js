const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    titleEn: { type: String, required: true },
    titleTa: { type: String, required: true },
    descriptionEn: { type: String, required: true },
    descriptionTa: { type: String, required: true },
    discountPercent: { type: Number, required: true, min: 1, max: 70 },
    applicableService: { type: String, default: 'all' },
    badgeColor: { type: String, default: 'from-orange-500 to-rose-600' },
    validUntil: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Offer', offerSchema);
