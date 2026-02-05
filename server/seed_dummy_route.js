const mongoose = require('mongoose');
const User = require('./models/User');
const Lot = require('./models/Lot');
const Item = require('./models/Item');
const config = require('./config');

const seedDummyRoute = async () => {
    try {
        await mongoose.connect(config.MONGO_URI);
        console.log('✅ MongoDB Connected');

        // 1. Find a driver
        const driver = await User.findOne({ role: 'driver' });
        if (!driver) {
            console.log('❌ No driver found. Please create a driver first.');
            process.exit(1);
        }
        console.log(`👤 Found driver: ${driver.name} (${driver.email})`);

        // 2. Clear existing active routes for this driver
        await Lot.deleteMany({ driverId: driver._id, status: { $in: ['assigned', 'in-progress'] } });
        console.log('🧹 Cleared existing active routes for driver.');

        // 3. Create a Dummy Lot (Route)
        const newLot = new Lot({
            zoneId: new mongoose.Types.ObjectId(), // Dummy Zone ID
            collectorId: new mongoose.Types.ObjectId(), // Dummy Collector ID
            driverId: driver._id,
            status: 'assigned',
            startTime: null,
            totalItems: 3
        });
        await newLot.save();
        console.log(`📦 Created new Lot: ${newLot._id}`);

        // 4. Create Dummy Items (Stops)
        const items = [
            {
                lotId: newLot._id,
                name: "Package #101",
                address: "Anna Nagar, Chennai",
                coordinates: { lat: 13.0827, lng: 80.2100 }, // Chennai
                customerName: "Ravi Kumar",
                customerPhone: "9876543210",
                status: "pending"
            },
            {
                lotId: newLot._id,
                name: "Package #102",
                address: "T. Nagar, Chennai",
                coordinates: { lat: 13.0418, lng: 80.2341 }, // Chennai
                customerName: "Priya Sharma",
                customerPhone: "9123456780",
                status: "pending"
            },
            {
                lotId: newLot._id,
                name: "Package #103",
                address: "Adyar, Chennai",
                coordinates: { lat: 13.0012, lng: 80.2565 }, // Chennai
                customerName: "Senthil Raj",
                customerPhone: "9988776655",
                status: "pending"
            }
        ];

        await Item.insertMany(items);
        console.log(`📍 Added ${items.length} stops to the route.`);

        console.log('✅ Dummy Route Assigned Successfully!');
        process.exit();

    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDummyRoute();
