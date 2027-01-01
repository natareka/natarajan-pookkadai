const express = require('express');
const Review = require('../models/Review');
const { protectAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/reviews (Public approved reviews; admin gets all with ?all=true)
router.get('/', async (req, res) => {
  try {
    const showAll = req.query.all === 'true';
    const filter = showAll ? {} : { isApproved: true };
    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    const avg =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : '5.0';
    res.json({ reviews, averageRating: Number(avg), total: reviews.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reviews (Public customer review submission)
router.post('/', async (req, res) => {
  try {
    const { customerName, location, serviceType, rating, comment, commentTa } = req.body;
    if (!customerName || !rating || !comment) {
      return res.status(400).json({ error: 'Name, rating and review comment are required' });
    }
    const review = await Review.create({
      customerName: customerName.trim(),
      location: (location || 'Tamil Nadu').trim(),
      serviceType: serviceType || 'marriage_decor',
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: comment.trim(),
      commentTa: (commentTa || '').trim(),
      isApproved: true,
    });
    res.status(201).json({ review });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/reviews/:id/toggle (Admin)
router.patch('/:id/toggle', protectAdmin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    review.isApproved = !review.isApproved;
    await review.save();
    res.json({ review });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/reviews/:id (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
