const express = require('express');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all restaurants
router.get('/', async (req, res) => {
  try {
    const restaurants = await Restaurant.find().populate('dishes');
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single restaurant
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate('dishes');
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add restaurant (Admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, timings, isOpen } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Restaurant name is required' });
    }

    const restaurant = new Restaurant({
      name,
      timings: timings || { open: '09:00', close: '22:00' },
      isOpen: isOpen !== undefined ? isOpen : true
    });

    await restaurant.save();
    res.status(201).json(restaurant);
  } catch (error) {
    console.error('Add restaurant error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update restaurant (Admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete restaurant (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    // Also delete all dishes of this restaurant
    await Dish.deleteMany({ restaurant: req.params.id });
    res.json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

