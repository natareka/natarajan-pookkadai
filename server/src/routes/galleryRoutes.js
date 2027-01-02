const express = require('express');
const GalleryPhoto = require('../models/GalleryPhoto');
const { protectAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  isCloudinaryConfigured,
  uploadImage,
  deleteCloudinaryImage,
} = require('../services/storageService');

const router = express.Router();

// GET /api/gallery (Public active gallery photos; admin gets all with ?all=true)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const photos = await GalleryPhoto.find(filter).sort({ createdAt: -1 });
    res.json({
      photos,
      storageMode: isCloudinaryConfigured() ? 'cloudinary' : 'mongodb',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gallery (Admin only — upload new flower photo to permanent storage!)
router.post('/', protectAdmin, upload.memory.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image file to upload' });
    }
    const { titleEn, titleTa, serviceType, priceLabel } = req.body;
    if (!titleEn || !titleEn.trim()) {
      return res.status(400).json({ error: 'Please enter a photo title' });
    }

    const uploaded = await uploadImage({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      folder: 'natarajan-pookkadai/gallery',
    });

    const photo = await GalleryPhoto.create({
      titleEn: titleEn.trim(),
      titleTa: (titleTa || titleEn).trim(),
      serviceType: serviceType || 'marriage_decor',
      priceLabel: (priceLabel || '').trim(),
      imageUrl: uploaded.url,
      storageProvider: uploaded.provider,
      cloudinaryPublicId: uploaded.publicId,
      isActive: true,
    });

    res.status(201).json({
      message: `Photo uploaded permanently via ${uploaded.provider}!`,
      photo,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/gallery/:id/toggle (Admin)
router.patch('/:id/toggle', protectAdmin, async (req, res) => {
  try {
    const photo = await GalleryPhoto.findById(req.params.id);
    if (!photo) return res.status(404).json({ error: 'Photo not found' });
    photo.isActive = !photo.isActive;
    await photo.save();
    res.json({ photo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/gallery/:id (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const photo = await GalleryPhoto.findByIdAndDelete(req.params.id);
    if (!photo) return res.status(404).json({ error: 'Photo not found' });
    if (photo.cloudinaryPublicId) {
      await deleteCloudinaryImage(photo.cloudinaryPublicId);
    }
    res.json({ message: 'Photo deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
