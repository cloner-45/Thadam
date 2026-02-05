const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const config = require('./config');

const debugDashboard = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        const managers = await User.find({ role: 'manager' });
        console.log(`\n--- Managers (${managers.length}) ---`);
        for (const m of managers) {
            const zones = await Zone.find({ managerId: m._id });
            const drivers = await User.find({ role: 'driver', managerId: m._id });

            console.log(`Manager: ${m.name} (${m.email}) [ID: ${m._id}]`);
            console.log(`- City: ${m.city}`);
            console.log(`- Zones Count: ${zones.length}`);
            console.log(`- Drivers Count: ${drivers.length}`);

            if (zones.length > 0) {
                console.log(`  - Zone Names: ${zones.map(z => z.name).join(', ')}`);
            }
        }

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

debugDashboard();
