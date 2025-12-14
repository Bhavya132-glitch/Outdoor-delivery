const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://sreebhavya76_db_user:x81FWK9BBKFHpErO@cluster0.kv44og6.mongodb.net/fooddelivery?retryWrites=true&w=majority';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./backend/routes/auth'));
app.use('/api/dishes', require('./backend/routes/dishes'));
app.use('/api/restaurants', require('./backend/routes/restaurants'));
app.use('/api/orders', require('./backend/routes/orders'));
app.use('/api/cart', require('./backend/routes/cart'));
app.use('/api/wishlist', require('./backend/routes/wishlist'));
app.use('/api/admin', require('./backend/routes/admin'));

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

