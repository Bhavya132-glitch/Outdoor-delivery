const express = require('express');
const Order = require('../models/Order');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all orders (Admin)
router.get('/orders', adminAuth, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('items.dish')
      .populate('restaurant')
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get analytics (Admin)
router.get('/analytics', adminAuth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Daily orders
    const dailyOrders = await Order.countDocuments({ createdAt: { $gte: today } });

    // Daily revenue
    const dailyRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: today }, paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const revenue = dailyRevenue[0]?.total || 0;

    // Popular dishes
    const popularDishes = await Dish.find().sort({ popularity: -1 }).limit(5).populate('restaurant', 'name');

    // Restaurant performance
    const restaurantPerformance = await Order.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: '$restaurant', orderCount: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      { $sort: { orderCount: -1 } }
    ]);

    const restaurantIds = restaurantPerformance.map(r => r._id);
    const restaurants = await Restaurant.find({ _id: { $in: restaurantIds } });
    const performanceWithNames = restaurantPerformance.map(perf => {
      const restaurant = restaurants.find(r => r._id.toString() === perf._id.toString());
      return {
        restaurant: restaurant ? restaurant.name : 'Unknown',
        orderCount: perf.orderCount,
        revenue: perf.revenue
      };
    });

    // Peak order hours
    const peakHours = await Order.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Customer return rate
    const totalUsers = await User.countDocuments();
    const usersWithOrders = await User.countDocuments({ orderHistory: { $exists: true, $ne: [] } });
    const returnRate = totalUsers > 0 ? (usersWithOrders / totalUsers) * 100 : 0;

    res.json({
      dailyOrders,
      revenue,
      popularDishes,
      restaurantPerformance: performanceWithNames,
      peakHours: peakHours.map(h => ({ hour: h._id, count: h.count })),
      returnRate: returnRate.toFixed(2)
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users (Admin)
router.get('/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('orderHistory');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user order history (Admin)
router.get('/users/:userId/orders', adminAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId })
      .populate('items.dish')
      .populate('restaurant')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

