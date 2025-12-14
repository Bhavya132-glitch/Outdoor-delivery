# Quick Start Guide

## Step 1: Install Dependencies
```bash
npm install
```

## Step 2: Setup Database (Optional - Creates Admin User and Sample Data)
```bash
npm run setup
```

This will create:
- Admin user (Phone: 9999999999, Password: admin123)
- Sample restaurants
- Sample dishes

## Step 3: Start the Server
```bash
npm start
```

The server will start on `http://localhost:3000`

## Step 4: Access the Application

### As Regular User:
1. Open `http://localhost:3000`
2. Sign up with your details
3. Browse dishes, add to cart, and place orders

### As Admin:
1. Login with:
   - Phone: `9999999999`
   - Password: `admin123`
2. Access Admin Dashboard from the user dropdown menu
3. Manage orders, dishes, restaurants, and view analytics

## Important Notes:

1. **Video URLs**: The sample dishes use placeholder video URLs. Replace them with actual video URLs in the database or through the admin panel.

2. **MongoDB Connection**: The MongoDB connection string is already configured. If you need to change it, edit the `.env` file.

3. **Admin Access**: To make any user an admin, update the `isAdmin` field to `true` in MongoDB for that user.

4. **UPI Payment**: The payment integration is simulated. In production, integrate with actual UPI payment gateways.

5. **Order Tracking**: Order status updates are polled every 5 seconds. In production, consider using WebSockets for real-time updates.

## Troubleshooting:

- **MongoDB Connection Error**: Check your MongoDB connection string in `.env`
- **Port Already in Use**: Change the PORT in `.env` or kill the process using port 3000
- **Module Not Found**: Run `npm install` again

## Next Steps:

1. Replace sample video URLs with actual dish videos
2. Add more restaurants and dishes through admin panel
3. Customize the UI colors and styling
4. Integrate real UPI payment gateway
5. Add email/SMS notifications for orders

