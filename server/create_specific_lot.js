const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const config = require('./config');

const createSpecificLot = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        // 1. Get the Manager and Zone
        const manager = await User.findOne({ role: 'manager' });
        if (!manager) {
            console.log('❌ No manager found.');
            return;
        }

        const zone = await Zone.findOne({ managerId: manager._id });
        if (!zone) {
            console.log('❌ No zone found for manager.');
            return;
        }

        console.log(`Creating Lot in Zone: ${zone.name} for Manager: ${manager.name}`);

        // 2. Create the Lot
        const newLot = new Lot({
            zoneId: zone._id,
            status: 'unassigned',
            stopsCount: 1, // Defaulting to 1 since it's a specific location
            estimatedEffort: 30,
            location: {
                lat: 10.827214,
                lng: 77.060554
            },
            fairnessParams: {
                burdenScore: 10
            }
        });

        await newLot.save();
        console.log(`✅ Lot Created Successfully! ID: ${newLot._id}`);
        console.log(`📍 Location: ${newLot.location.lat}, ${newLot.location.lng}`);

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

createSpecificLot();
