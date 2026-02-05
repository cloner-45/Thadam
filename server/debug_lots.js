const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const config = require('./config');

const debugLots = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        // 1. Check Manager
        const manager = await User.findOne({ role: 'manager' });
        console.log(`\nManager: ${manager.name} [ID: ${manager._id}]`);
        console.log(`Manager zoneId: ${manager.zoneId}`); // Check if this is set

        // 2. Check Unassigned Lots
        const lots = await Lot.find({ status: 'unassigned' }).populate('zoneId');
        console.log(`\nFound ${lots.length} unassigned lots.`);

        lots.forEach(lot => {
            console.log(`- Lot ${lot._id} | Zone: ${lot.zoneId ? `${lot.zoneId.name} (${lot.zoneId._id})` : 'NULL (Orphaned!)'}`);
        });

        // 3. Simulating the API logic
        const filteredLots = manager.zoneId ? lots.filter(l => l.zoneId && l.zoneId._id.equals(manager.zoneId)) : lots;
        console.log(`\nAPI would return: ${filteredLots.length} lots.`);

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

debugLots();
