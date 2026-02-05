const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const Item = require('./models/Item');
require('dotenv').config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // 1. Get a manager
        const manager = await User.findOne({ role: 'manager' });
        if (!manager) {
            console.log('Please create a manager first.');
            process.exit(1);
        }

        // 2. Create Zones for New Delhi and Mumbai
        const zones = [
            { name: 'Connaught Place', city: 'New Delhi', managerId: manager._id },
            { name: 'South Ext', city: 'New Delhi', managerId: manager._id },
            { name: 'Andheri West', city: 'Mumbai', managerId: manager._id },
            { name: 'Bandra East', city: 'Mumbai', managerId: manager._id }
        ];

        await Zone.deleteMany({});
        const createdZones = await Zone.insertMany(zones);
        console.log('Zones created');

        // 3. Create some Unassigned Lots
        const lots = [
            { zoneId: createdZones[0]._id, status: 'unassigned', stopsCount: 12, estimatedEffort: 85 },
            { zoneId: createdZones[1]._id, status: 'unassigned', stopsCount: 8, estimatedEffort: 40 },
            { zoneId: createdZones[2]._id, status: 'unassigned', stopsCount: 15, estimatedEffort: 95 }
        ];

        await Lot.deleteMany({});
        await Lot.insertMany(lots);
        console.log('Unassigned Lots created');

        console.log('Seeding complete!');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedData();
