const express = require('express');
const Dish = require('../models/Dish');
const { auth } = require('../middleware/auth');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all dishes (with filters)
router.get('/', async (req, res) => {
  try {
    let query = {};

    // Filter by veg/non-veg
    if (req.query.isVeg !== undefined) {
      query.isVeg = req.query.isVeg === 'true';
    }

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by availability
    if (req.query.availability !== undefined) {
      query.availability = req.query.availability === 'true';
    }

    // Price range filter
    if (req.query.minPrice) {
      query.price = { ...query.price, $gte: Number(req.query.minPrice) };
    }
    if (req.query.maxPrice) {
      query.price = { ...query.price, $lte: Number(req.query.maxPrice) };
    }

    let dishes = await Dish.find(query).populate('restaurant', 'name isOpen');

    // Sort
    const sortBy = req.query.sortBy;
    if (sortBy === 'priceLow') {
      dishes.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceHigh') {
      dishes.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'popular') {
      dishes.sort((a, b) => b.popularity - a.popularity);
    }

    res.json(dishes);
  } catch (error) {
    console.error('Get dishes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single dish
router.get('/:id', async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id).populate('restaurant');
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    res.json(dish);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add dish (Admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, videoUrl, price, category, isVeg, availability, restaurant } = req.body;

    if (!name || !videoUrl || !price || !category || !restaurant) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const dish = new Dish({
      name,
      videoUrl,
      price,
      category,
      isVeg: isVeg !== undefined ? isVeg : true,
      availability: availability !== undefined ? availability : true,
      restaurant
    });

    await dish.save();
    res.status(201).json(dish);
  } catch (error) {
    console.error('Add dish error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update dish (Admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const dish = await Dish.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    res.json(dish);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete dish (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const dish = await Dish.findByIdAndDelete(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    res.json({ message: 'Dish deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

