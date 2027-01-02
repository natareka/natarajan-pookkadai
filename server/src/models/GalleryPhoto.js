const mongoose = require('mongoose');

const galleryPhotoSchema = new mongoose.Schema(
  {
    titleEn: {
      type: String,
      required: true,
      trim: true,
    },
    titleTa: {
      type: String,
      default: '',
      trim: true,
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
      default: 'marriage_decor',
    },
    priceLabel: {
      type: String,
      default: '',
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'mongodb'],
      default: 'mongodb',
    },
    cloudinaryPublicId: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GalleryPhoto', galleryPhotoSchema);
