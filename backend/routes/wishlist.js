const express = require('express');
const User = require('../models/User');
const Dish = require('../models/Dish');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get user's wishlist
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json(user.wishlist || []);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add to wishlist
router.post('/add/:dishId', auth, async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.dishId);
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }

    const user = await User.findById(req.user._id);
    if (user.wishlist.includes(req.params.dishId)) {
      return res.status(400).json({ message: 'Dish already in wishlist' });
    }

    user.wishlist.push(req.params.dishId);
    await user.save();
    await user.populate('wishlist');

    res.json({ message: 'Added to wishlist', wishlist: user.wishlist });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove from wishlist
router.delete('/remove/:dishId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.wishlist = user.wishlist.filter(
      dishId => dishId.toString() !== req.params.dishId
    );
    await user.save();
    await user.populate('wishlist');

    res.json({ message: 'Removed from wishlist', wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if dish is in wishlist
router.get('/check/:dishId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isInWishlist = user.wishlist.some(
      dishId => dishId.toString() === req.params.dishId
    );
    res.json({ isInWishlist });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


