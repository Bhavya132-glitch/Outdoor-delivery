const mongoose = require('mongoose');
const User = require('./backend/models/User');
const Restaurant = require('./backend/models/Restaurant');
const Dish = require('./backend/models/Dish');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://sreebhavya76_db_user:x81FWK9BBKFHpErO@cluster0.kv44og6.mongodb.net/fooddelivery?retryWrites=true&w=majority';

async function setup() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // Create admin user
        const adminPhone = '9999999999';
        const adminPassword = 'admin123';
        
        let admin = await User.findOne({ phone: adminPhone });
        if (!admin) {
            admin = new User({
                name: 'Admin',
                phone: adminPhone,
                password: adminPassword,
                isAdmin: true
            });
            await admin.save();
            console.log('Admin user created:');
            console.log(`Phone: ${adminPhone}`);
            console.log(`Password: ${adminPassword}`);
        } else {
            admin.isAdmin = true;
            await admin.save();
            console.log('Admin user already exists, updated to admin');
        }

        // Create sample restaurants
        const restaurants = [
            { name: 'Spice Garden', timings: { open: '10:00', close: '22:00' }, isOpen: true },
            { name: 'Pizza Palace', timings: { open: '11:00', close: '23:00' }, isOpen: true },
            { name: 'Sweet Treats', timings: { open: '09:00', close: '21:00' }, isOpen: true }
        ];

        const createdRestaurants = [];
        for (const restData of restaurants) {
            let restaurant = await Restaurant.findOne({ name: restData.name });
            if (!restaurant) {
                restaurant = new Restaurant(restData);
                await restaurant.save();
                createdRestaurants.push(restaurant);
                console.log(`Created restaurant: ${restaurant.name}`);
            } else {
                createdRestaurants.push(restaurant);
            }
        }

        // Create sample dishes
        const sampleDishes = [
            {
                name: 'Chicken Biryani',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                price: 250,
                category: 'Biryani',
                isVeg: false,
                availability: true,
                restaurant: createdRestaurants[0]._id
            },
            {
                name: 'Veg Biryani',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                price: 200,
                category: 'Biryani',
                isVeg: true,
                availability: true,
                restaurant: createdRestaurants[0]._id
            },
            {
                name: 'Margherita Pizza',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                price: 300,
                category: 'Pizza',
                isVeg: true,
                availability: true,
                restaurant: createdRestaurants[1]._id
            },
            {
                name: 'Pepperoni Pizza',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                price: 350,
                category: 'Pizza',
                isVeg: false,
                availability: true,
                restaurant: createdRestaurants[1]._id
            },
            {
                name: 'Chocolate Cake',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                price: 150,
                category: 'Desserts',
                isVeg: true,
                availability: true,
                restaurant: createdRestaurants[2]._id
            },
            {
                name: 'Thali Meal',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                price: 180,
                category: 'Meals',
                isVeg: true,
                availability: true,
                restaurant: createdRestaurants[0]._id
            },
            {
                name: 'Chicken Wings',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                price: 220,
                category: 'Starters',
                isVeg: false,
                availability: true,
                restaurant: createdRestaurants[1]._id
            },
            {
                name: 'Fresh Lime Soda',
                videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
                price: 50,
                category: 'Drinks',
                isVeg: true,
                availability: true,
                restaurant: createdRestaurants[2]._id
            }
        ];

        for (const dishData of sampleDishes) {
            const existingDish = await Dish.findOne({ name: dishData.name, restaurant: dishData.restaurant });
            if (!existingDish) {
                const dish = new Dish(dishData);
                await dish.save();
                console.log(`Created dish: ${dish.name}`);
            }
        }

        console.log('\nSetup completed successfully!');
        console.log('\nAdmin Login Credentials:');
        console.log('Phone: 9999999999');
        console.log('Password: admin123');
        console.log('\nYou can now start the server with: npm start');

    } catch (error) {
        console.error('Setup error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

setup();

