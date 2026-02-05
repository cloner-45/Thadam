const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const Item = require('./models/Item');
const config = require('./config');

const seedData = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('Connected to DB');

        // 1. Get Driver "Bee"
        const driver = await User.findOne({ name: /Bee/i, role: 'driver' });
        if (!driver) {
            console.error('Driver "Bee" not found. Please create her first.');
            process.exit(1);
        }

        // 2. Clear existing lots/items for this driver to avoid duplicates
        const existingLots = await Lot.find({ driverId: driver._id });
        const lotIds = existingLots.map(l => l._id);
        await Item.deleteMany({ lotId: { $in: lotIds } });
        await Lot.deleteMany({ driverId: driver._id });

        // 3. Create a Zone
        let zone = await Zone.findOne({ name: 'Central', city: 'Coimbatore' });
        if (!zone) {
            zone = await Zone.create({
                name: 'Central',
                city: 'Coimbatore'
            });
        }

        // 4. Create Lot
        const lot = await Lot.create({
            zoneId: zone._id,
            driverId: driver._id,
            status: 'assigned',
            stopsCount: 5
        });

        // 5. Create Items (Coimbatore Locations)
        const stops = [
            { name: "Electronics - Gandhipuram", address: "Gandhipuram, Coimbatore", lat: 11.0183, lng: 76.9644 },
            { name: "Apparel - RS Puram", address: "RS Puram, Coimbatore", lat: 11.0124, lng: 76.9456 },
            { name: "Kitchenware - Race Course", address: "Race Course, Coimbatore", lat: 11.0001, lng: 76.9754 },
            { name: "Books - Peelamedu", address: "Peelamedu, Coimbatore", lat: 11.0256, lng: 77.0123 },
            { name: "Furniture - Saibaba Colony", address: "Saibaba Colony, Coimbatore", lat: 11.0274, lng: 76.9432 }
        ];

        for (const stop of stops) {
            await Item.create({
                lotId: lot._id,
                name: stop.name,
                address: stop.address,
                coordinates: { lat: stop.lat, lng: stop.lng },
                customerName: "Customer " + Math.floor(Math.random() * 100),
                status: 'pending'
            });
        }

        console.log(`Successfully seeded ${stops.length} items for Lot ${lot._id} assigned to ${driver.name}`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedData();
