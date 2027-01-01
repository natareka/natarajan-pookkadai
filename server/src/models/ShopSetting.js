const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema(
  {
    key: { type: String, required: true }, // 'natarajan', 'rajkumar', 'tamildeva'
    nameEn: { type: String, required: true },
    nameTa: { type: String, required: true },
    roleEn: { type: String, required: true },
    roleTa: { type: String, required: true },
    bioEn: { type: String, default: '' },
    bioTa: { type: String, default: '' },
    phone: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
  },
  { _id: false }
);

const shopBranchSchema = new mongoose.Schema(
  {
    nameEn: { type: String, required: true },
    nameTa: { type: String, required: true },
    addressEn: { type: String, required: true },
    addressTa: { type: String, required: true },
    phone: { type: String, required: true },
    timings: { type: String, default: '4:00 AM - 10:30 PM' },
  },
  { _id: false }
);

const shopSettingSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'main', unique: true },
    shopNameEn: { type: String, default: 'Natarajan Pookkadai' },
    shopNameTa: { type: String, default: 'நடராஜன் பூக்கடை' },
    ownerEmail: { type: String, default: 'owner@natarajanpookkadai.in' },
    ownerPhone: { type: String, default: '9876543210' },
    whatsappNumber: { type: String, default: '919876543210' },
    yearsExperience: { type: Number, default: 55 },
    totalBranches: { type: Number, default: 4 },
    autoReminderEnabled: { type: Boolean, default: true },
    reminderDays: { type: [Number], default: [3, 2, 1] },
    familyMembers: { type: [familyMemberSchema], default: [] },
    branches: { type: [shopBranchSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ShopSetting', shopSettingSchema);
