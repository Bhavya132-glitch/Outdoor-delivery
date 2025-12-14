# How to Change Video URLs

There are **4 ways** to change video URLs for dishes in this application:

## Method 1: Through Admin Panel (Easiest) ⭐

1. **Login as Admin**
   - Phone: `9999999999`
   - Password: `admin123`

2. **Go to Admin Dashboard**
   - Click on your name in navbar → "Admin Dashboard"
   - Or login directly as admin

3. **Navigate to Dishes Tab**
   - Click on "Dishes" tab in admin dashboard

4. **Edit Dish**
   - Click "Edit" button next to any dish
   - Update the "Video URL" field
   - Click "Save"

## Method 2: Direct MongoDB Update

1. **Connect to MongoDB**
   - Use MongoDB Compass or MongoDB Shell
   - Connect to your database: `fooddelivery`

2. **Update Video URL**
   ```javascript
   // Update single dish
   db.dishes.updateOne(
     { name: "Chicken Biryani" },
     { $set: { videoUrl: "https://your-new-video-url.com/video.mp4" } }
   )

   // Update multiple dishes
   db.dishes.updateMany(
     { category: "Biryani" },
     { $set: { videoUrl: "https://your-new-video-url.com/video.mp4" } }
   )

   // Update by dish ID
   db.dishes.updateOne(
     { _id: ObjectId("dish_id_here") },
     { $set: { videoUrl: "https://your-new-video-url.com/video.mp4" } }
   )
   ```

## Method 3: Through API Call

Use Postman, curl, or any API client:

```bash
# Update dish video URL
curl -X PUT http://localhost:3000/api/dishes/DISH_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "videoUrl": "https://your-new-video-url.com/video.mp4"
  }'
```

## Method 4: Update in Code (For New Dishes)

Edit `setup.js` file and change video URLs before running setup:

```javascript
const sampleDishes = [
    {
        name: 'Chicken Biryani',
        videoUrl: 'https://your-new-video-url.com/chicken-biryani.mp4', // Change this
        price: 250,
        // ... rest of the fields
    }
];
```

Then run: `npm run setup`

---

## Video URL Requirements

✅ **Supported Formats:**
- Direct video file URLs (`.mp4`, `.webm`, `.ogg`)
- YouTube embed URLs
- Vimeo embed URLs
- Any publicly accessible video URL

✅ **Best Practices:**
- Use HTTPS URLs
- Ensure videos are publicly accessible
- Keep file sizes reasonable (< 50MB recommended)
- Use `.mp4` format for best browser compatibility

✅ **Example URLs:**
```
https://example.com/videos/dish-video.mp4
https://www.youtube.com/embed/VIDEO_ID
https://player.vimeo.com/video/VIDEO_ID
```

❌ **Not Supported:**
- Local file paths (`file:///...`)
- Private/authenticated URLs (without public access)
- Very large files (> 100MB)

---

## Quick Test

After changing a video URL:
1. Refresh the home page
2. Find the dish card
3. The video should load with the new URL

If video doesn't load:
- Check if URL is accessible (open in browser)
- Check browser console for errors
- Verify URL format is correct

