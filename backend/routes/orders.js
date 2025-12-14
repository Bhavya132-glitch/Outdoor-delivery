const express = require('express');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Dish = require('../models/Dish');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create order
router.post('/', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.dish');
    
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Group items by restaurant
    const restaurantGroups = {};
    for (const item of cart.items) {
      const dish = item.dish;
      const restaurantId = dish.restaurant.toString();
      
      if (!restaurantGroups[restaurantId]) {
        restaurantGroups[restaurantId] = {
          restaurant: dish.restaurant,
          items: []
        };
      }
      
      restaurantGroups[restaurantId].items.push({
        dish: dish._id,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions || '',
        price: dish.price
      });
    }

    // Create orders for each restaurant
    const orders = [];
    for (const restaurantId in restaurantGroups) {
      const group = restaurantGroups[restaurantId];
      const itemsTotal = group.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const tax = 0;
      const deliveryCharges = 0;
      const totalAmount = itemsTotal;

      const order = new Order({
        user: req.user._id,
        items: group.items,
        restaurant: group.restaurant,
        itemsTotal,
        tax,
        deliveryCharges,
        totalAmount,
        paymentStatus: 'completed'
      });

      await order.save();
      await order.populate('items.dish');
      await order.populate('restaurant');
      await order.populate('user', 'name phone');
      
      orders.push(order);

      // Update dish popularity
      for (const item of group.items) {
        await Dish.findByIdAndUpdate(item.dish, { $inc: { popularity: item.quantity } });
      }

      // Add to user's order history
      await User.findByIdAndUpdate(req.user._id, {
        $push: { orderHistory: order._id }
      });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json(orders);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's orders
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.dish')
      .populate('restaurant')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single order
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.dish')
      .populate('restaurant')
      .populate('user', 'name phone');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user owns the order or is admin
    if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status (Admin)
router.put('/:id/status', auth, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const { deliveryStatus } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.deliveryStatus = deliveryStatus;
    if (deliveryStatus === 'Delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();
    await order.populate('items.dish');
    await order.populate('restaurant');
    await order.populate('user', 'name phone');

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

