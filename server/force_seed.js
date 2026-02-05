const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const config = require('./config');

const forceSeed = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        const manager = await User.findOne({ role: 'manager' });
        const zone = await Zone.findOne({ managerId: manager._id });

        if (!zone) {
            console.log('❌ No zone found for manager. Cannot create lots.');
            return;
        }

        console.log(`Creating 3 NEW Unassigned Lots for Zone: ${zone.name}...`);

        await Lot.create([
            {
                zoneId: zone._id,
                stopsCount: 6,
                estimatedEffort: 40,
                status: 'unassigned',
                fairnessParams: { burdenScore: 20 }
            },
            {
                zoneId: zone._id,
                stopsCount: 9,
                estimatedEffort: 55,
                status: 'unassigned',
                fairnessParams: { burdenScore: 30 }
            },
            {
                zoneId: zone._id,
                stopsCount: 4,
                estimatedEffort: 25,
                status: 'unassigned',
                fairnessParams: { burdenScore: 10 }
            }
        ]);

        console.log('✅ Forced Seed Complete! You should see 3 new pending deliveries.');

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

forceSeed();
