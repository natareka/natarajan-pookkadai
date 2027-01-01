const express = require('express');
const Offer = require('../models/Offer');
const { protectAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/offers (Public active offers)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const offers = await Offer.find(filter).sort({ discountPercent: -1 });
    res.json({ offers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/offers (Admin)
router.post('/', protectAdmin, async (req, res) => {
  try {
    const offer = await Offer.create(req.body);
    res.status(201).json({ offer });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/offers/:id (Admin)
router.patch('/:id', protectAdmin, async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!offer) return res.status(404).json({ error: 'Offer not found' });
    res.json({ offer });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/offers/:id (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    await Offer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Offer deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
