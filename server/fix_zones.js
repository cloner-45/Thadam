const mongoose = require('mongoose');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const User = require('./models/User');
const config = require('./config');

const fixZones = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        const zones = await Zone.find({});
        console.log(`Found ${zones.length} total zones.`);

        const uniqueMaps = {};
        const toDelete = [];

        // Identify duplicates
        for (const z of zones) {
            const key = `${z.city}-${z.name}`;
            if (uniqueMaps[key]) {
                console.log(`Duplicate found: ${z.name} (${z.city}) [ID: ${z._id}] -> Will delete and reassign to ${uniqueMaps[key]._id}`);

                // Reassign Lots
                const lotUpdate = await Lot.updateMany({ zoneId: z._id }, { zoneId: uniqueMaps[key]._id });
                console.log(`   - Moved ${lotUpdate.modifiedCount} lots.`);

                // Reassign Drivers (if they have zoneId)
                const driverUpdate = await User.updateMany({ zoneId: z._id }, { zoneId: uniqueMaps[key]._id });
                console.log(`   - Moved ${driverUpdate.modifiedCount} drivers.`);

                toDelete.push(z._id);
            } else {
                uniqueMaps[key] = z;
            }
        }

        if (toDelete.length > 0) {
            console.log(`\nDeleting ${toDelete.length} duplicate zones...`);
            await Zone.deleteMany({ _id: { $in: toDelete } });
            console.log('✅ Duplicates removed and references updated.');
        } else {
            console.log('\n✅ No duplicates to remove.');
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

fixZones();
