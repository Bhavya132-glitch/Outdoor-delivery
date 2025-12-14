# Payment Gateway Setup Guide

## Razorpay Integration

This application uses Razorpay for payment processing. Razorpay supports UPI payments including PhonePe, Google Pay, and Paytm.

### Setup Steps:

1. **Create a Razorpay Account**
   - Go to https://razorpay.com/
   - Sign up for a free account
   - Complete KYC verification

2. **Get API Keys**
   - Login to Razorpay Dashboard
   - Go to Settings → API Keys
   - Generate Test Keys (for development) or Live Keys (for production)
   - Copy your Key ID and Key Secret

3. **Configure Environment Variables**
   - Open `.env` file
   - Add your Razorpay credentials:
   ```
   RAZORPAY_KEY_ID=your_key_id_here
   RAZORPAY_KEY_SECRET=your_key_secret_here
   ```

4. **Update Frontend Key**
   - The Razorpay key ID is also used in the frontend
   - Update `public/app.js` line in `confirmPayment()` function if needed
   - Or set it via environment variable in backend and pass it in the API response

### Test Mode

For testing, use Razorpay's test mode:
- Test cards: https://razorpay.com/docs/payments/test-cards/
- Test UPI: Use any UPI ID (it won't actually charge)

### Production Mode

For production:
1. Complete Razorpay KYC
2. Switch to Live Keys
3. Update `.env` with live credentials
4. Test thoroughly before going live

### Payment Flow

1. User clicks "Confirm Payment"
2. Frontend creates Razorpay order via `/api/payment/create-order`
3. Razorpay payment modal opens
4. User selects UPI app (PhonePe/GPay/Paytm) or other payment method
5. Payment is processed
6. Backend verifies payment via `/api/payment/verify`
7. Order is created after successful verification

### Troubleshooting

- **Payment modal not opening**: Check Razorpay script is loaded in HTML
- **Payment verification fails**: Check Razorpay keys are correct
- **Order not created after payment**: Check backend logs for errors

