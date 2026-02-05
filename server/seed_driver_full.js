const mongoose = require('mongoose');
const User = require('./models/User');
const Route = require('./models/Route');
const bcrypt = require('bcryptjs');
const config = require('./config');

const seedDriver = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('Connected to DB');

        // 1. Create/Reset Driver
        await User.deleteMany({ email: 'driver@logistics.com' });
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('driver123', salt);

        const driver = new User({
            name: 'Alex Driver',
            email: 'driver@logistics.com',
            password: hashedPassword,
            role: 'driver',
            workloadScore: 42,
            burdenRatio: 1.15,
            pointsScored: 1250,
            currentZone: 'North Hills',
            vehicleHealth: 98
        });
        await driver.save();
        console.log('Driver created: Alex Driver');

        // 2. Create Active Route
        // Mocking some locations around a central point (e.g., Chennai or Generic City)
        // Using Generic Lat/Lng for visualization
        const route = new Route({
            driverId: driver._id,
            managerId: driver._id, // Self-assigned for demo
            status: 'assigned',
            rationale: 'Optimized for high-density delivery based on your preferred zone.',
            distance: 12.5, // km
            estimatedTime: 45, // mins
            stops: [
                {
                    address: "123 Tech Park, Innovation St",
                    coordinates: { lat: 13.0827, lng: 80.2707 }, // Central Station
                    customerName: "Tech Solutions Inc",
                    customerPhone: "+91 98765 43210",
                    products: ["Server Rack", "Cables"],
                    status: 'pending'
                },
                {
                    address: "45 Green Way, Eco City",
                    coordinates: { lat: 13.0891, lng: 80.2096 }, // Anna Nagar
                    customerName: "Sarah Connor",
                    customerPhone: "+91 99887 76655",
                    products: ["Organic Soil", "Planters"],
                    status: 'pending'
                },
                {
                    address: "78 Blue Tower, Sky Lane",
                    coordinates: { lat: 13.0604, lng: 80.2496 }, // T. Nagar
                    customerName: "John Wick",
                    customerPhone: "+91 88776 65544",
                    products: ["Pencils", "Notepad"],
                    status: 'pending'
                }
            ]
        });

        await route.save();
        console.log('Route assigned with 3 stops');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDriver();
