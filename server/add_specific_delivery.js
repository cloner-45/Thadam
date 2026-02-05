const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const Item = require('./models/Item');
const config = require('./config');

const addDelivery = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        const manager = await User.findOne({ role: 'manager' });
        const zone = await Zone.findOne({ managerId: manager._id });

        if (!zone) {
            console.log('❌ No zone found for manager. Cannot add delivery.');
            return;
        }

        console.log(`Creating Delivery at 10.827040, 77.060508...`);

        // 1. Create the Lot container
        const newLot = await Lot.create({
            zoneId: zone._id,
            status: 'unassigned', // Start as unassigned so Manager can see it
            stopsCount: 1,
            estimatedEffort: 25,
            location: { // Lot center
                lat: 10.827040,
                lng: 77.060508
            },
            fairnessParams: { burdenScore: 12 }
        });

        // 2. Create the actual Stop (Item)
        // ESSENTIAL for Driver Dashboard to see it after assignment
        await Item.create({
            lotId: newLot._id,
            name: 'Priority Package (Custom Loc)',
            address: '10.827040, 77.060508',
            coordinates: {
                lat: 10.827040,
                lng: 77.060508
            },
            customerName: 'Direct Request',
            customerPhone: '987-654-3210',
            status: 'pending'
        });

        console.log(`✅ Delivery Created! Lot ID: ${newLot._id}`);
        console.log('   - Added to "Pending Deliveries" in Manager Dashboard.');
        console.log('   - Ready to be Auto-Assigned.');

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

addDelivery();
