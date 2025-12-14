# Food Delivery Web Application

A complete full-stack food delivery web application built with Node.js, Express, MongoDB, and vanilla JavaScript.

## Features

### User Features
- **Signup/Login**: Secure authentication with phone number and password
- **Marketplace**: Browse all dishes from all restaurants with filters and sorting
- **Cart Management**: Add items, update quantities, add special instructions
- **UPI Payment**: Integration with PhonePe, Google Pay, and Paytm
- **Order Tracking**: Real-time order status updates (Accepted → Preparing → Delivered)
- **Profile Management**: Update name, phone, and password
- **Wishlist**: Save favorite dishes for later

### Admin Features
- **Order Management**: View all orders, update delivery status
- **Dish Management**: Add, edit, delete dishes with video uploads
- **Restaurant Management**: Manage restaurants, timings, and status
- **Analytics Dashboard**: Daily orders, revenue, popular dishes, restaurant performance
- **User Management**: View all users and their order history

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: bcryptjs

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "auction ai"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure MongoDB**
   - The MongoDB connection string is already configured in `.env` file
   - Connection string: `mongodb+srv://sreebhavya76_db_user:x81FWK9BBKFHpErO@cluster0.kv44og6.mongodb.net/fooddelivery?retryWrites=true&w=majority`
   - Database name: `fooddelivery`

4. **Start the server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Access the application**
   - Open your browser and navigate to `http://localhost:3000`

## Setup Admin User

To create an admin user, you can either:

1. **Use MongoDB Compass or MongoDB Shell**:
   ```javascript
   use fooddelivery
   db.users.updateOne(
     { phone: "YOUR_PHONE_NUMBER" },
     { $set: { isAdmin: true } }
   )
   ```

2. **Or sign up normally and update via MongoDB**:
   - Sign up with any phone number
   - Connect to MongoDB and set `isAdmin: true` for that user

## Project Structure

```
.
├── backend/
│   ├── models/          # MongoDB models (User, Dish, Restaurant, Order, Cart)
│   ├── routes/          # API routes (auth, dishes, restaurants, orders, cart, admin)
│   └── middleware/      # Authentication middleware
├── public/
│   ├── index.html       # Main HTML file
│   ├── styles.css       # All CSS styles
│   └── app.js          # Frontend JavaScript
├── server.js            # Express server entry point
├── package.json         # Dependencies and scripts
└── .env                 # Environment variables (MongoDB connection)
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User signup
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Dishes
- `GET /api/dishes` - Get all dishes (with filters)
- `GET /api/dishes/:id` - Get single dish
- `POST /api/dishes` - Add dish (Admin only)
- `PUT /api/dishes/:id` - Update dish (Admin only)
- `DELETE /api/dishes/:id` - Delete dish (Admin only)

### Restaurants
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get single restaurant
- `POST /api/restaurants` - Add restaurant (Admin only)
- `PUT /api/restaurants/:id` - Update restaurant (Admin only)
- `DELETE /api/restaurants/:id` - Delete restaurant (Admin only)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update/:itemId` - Update cart item
- `DELETE /api/cart/remove/:itemId` - Remove item from cart
- `DELETE /api/cart/clear` - Clear cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Admin
- `GET /api/admin/orders` - Get all orders
- `GET /api/admin/analytics` - Get analytics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:userId/orders` - Get user's order history

## Usage

### For Users:
1. Sign up with your name, phone number, and password
2. Browse dishes on the home page
3. Use filters to find dishes by category, price, veg/non-veg
4. Add dishes to cart
5. Review cart, add special instructions, and checkout
6. Select UPI payment method and confirm
7. Track your order status in real-time
8. View order history in profile

### For Admins:
1. Login with admin credentials
2. Access admin dashboard
3. Manage orders, dishes, and restaurants
4. View analytics and user data
5. Update order delivery status

## Notes

- The application uses JWT tokens stored in localStorage for authentication
- Passwords are hashed using bcryptjs
- Order status updates are polled every 5 seconds
- Video URLs for dishes should be publicly accessible
- The app is fully responsive and works on mobile devices

## Environment Variables

Create a `.env` file in the root directory (copy from `.env.example`):

```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=3000
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### Payment Gateway Setup

This app uses Razorpay for payments. See `PAYMENT_SETUP.md` for detailed setup instructions.

1. Sign up at https://razorpay.com/
2. Get your API keys from Razorpay Dashboard
3. Add them to `.env` file
4. The payment gateway will work with UPI (PhonePe, Google Pay, Paytm) and other methods

## License

ISC

