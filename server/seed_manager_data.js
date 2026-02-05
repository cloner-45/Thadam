const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const config = require('./config');

const seed = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        // 1. Get the Manager
        const manager = await User.findOne({ role: 'manager' });
        if (!manager) {
            console.log('❌ No manager found. Creating one...');
            // Create default manager if none
            // (Skipping for now assuming one exists based on previous logs)
            return;
        }
        console.log(`🎯 Targeted Manager: ${manager.name} (${manager._id})`);

        // 2. Assign OR Create Zones
        let zones = await Zone.find({});
        if (zones.length === 0) {
            console.log('Creating default zones...');
            zones = await Zone.create([
                { name: 'Downtown', city: 'Chennai', managerId: manager._id, metrics: { lambda: 0.5 } },
                { name: 'Suburbs', city: 'Chennai', managerId: manager._id, metrics: { lambda: 0.7 } },
                { name: 'Industrial', city: 'Coimbatore', managerId: manager._id, metrics: { lambda: 0.3 } }
            ]);
        } else {
            console.log(`Updating ${zones.length} existing zones to belong to this manager...`);
            await Zone.updateMany({}, { managerId: manager._id });
        }

        // 3. Assign OR Create Drivers
        let drivers = await User.find({ role: 'driver' });
        if (drivers.length < 3) {
            console.log('Creating sample drivers...');
            // Create a few drivers
            const newDrivers = await User.create([
                { name: 'Ramesh Kumar', email: 'ramesh@driver.com', password: '123', role: 'driver', managerId: manager._id, status: 'available', location: { lat: 13.0827, lng: 80.2707 }, metrics: { fairnessScore: 85, burdenRatio: 0.95 } },
                { name: 'Suresh Lee', email: 'suresh@driver.com', password: '123', role: 'driver', managerId: manager._id, status: 'on-route', location: { lat: 13.0850, lng: 80.2100 }, metrics: { fairnessScore: 92, burdenRatio: 1.1 } },
                { name: 'Vikram Singh', email: 'vikram@driver.com', password: '123', role: 'driver', managerId: manager._id, status: 'available', location: { lat: 11.0168, lng: 76.9558 }, metrics: { fairnessScore: 78, burdenRatio: 0.8 } }
            ]);
        } else {
            console.log(`Updating ${drivers.length} existing drivers to belong to this manager...`);
            await User.updateMany({ role: 'driver' }, { managerId: manager._id });
        }

        // 4. Create Unassigned Lots
        const lotCount = await Lot.countDocuments({});
        if (lotCount < 5) {
            console.log('Creating sample unassigned lots...');
            const zone = zones[0] || (await Zone.findOne());
            await Lot.create([
                {
                    zoneId: zone._id,
                    stopsCount: 8,
                    estimatedEffort: 45,
                    status: 'unassigned',
                    fairnessParams: { burdenScore: 25 }
                },
                {
                    zoneId: zone._id,
                    stopsCount: 12,
                    estimatedEffort: 60,
                    status: 'unassigned',
                    fairnessParams: { burdenScore: 35 }
                },
                {
                    zoneId: zone._id,
                    stopsCount: 5,
                    estimatedEffort: 30,
                    status: 'unassigned',
                    fairnessParams: { burdenScore: 15 }
                }
            ]);
        }

        console.log('✅ Seeding Complete! The Manager Dashboard should now have data.');

    } catch (err) {
        console.error('❌ Seeding Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

seed();
