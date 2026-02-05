const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const config = require('./config');

const check = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        // 1. Find all managers
        const managers = await User.find({ role: 'manager' });
        console.log(`Found ${managers.length} managers.`);

        if (managers.length === 0) {
            console.log('❌ NO MANAGERS FOUND! Please register a manager first.');
            return;
        }

        for (const m of managers) {
            console.log(`\n--- Manager: ${m.name} (${m.email}) ---`);
            const mId = m._id;

            // 2. Count Drivers assigned to this manager
            const drivers = await User.find({ role: 'driver', managerId: mId });
            console.log(`   Drivers Assigned: ${drivers.length}`);
            drivers.forEach(d => console.log(`     - ${d.name} (${d.email})`));

            // 3. Count Zones assigned to this manager (Zone model might store managerId)
            // Checking Zone schema structure via query
            const zones = await Zone.find({ managerId: mId });
            console.log(`   Zones Assigned: ${zones.length}`);
            zones.forEach(z => console.log(`     - ${z.name} (${z.city})`));

            // 4. Unassigned Lots
            const lots = await Lot.find({ status: 'unassigned' });
            // Since lot filtering depends on zoneId matching manager, let's see global unassigned count
            console.log(`   Total Unassigned Lots (Global): ${lots.length}`);
        }

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

check();
