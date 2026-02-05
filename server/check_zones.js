const mongoose = require('mongoose');
const Zone = require('./models/Zone');
const config = require('./config');

const checkZones = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        const zones = await Zone.find({});
        console.log(`Found ${zones.length} total zones.`);

        const seen = {};
        const duplicates = [];

        zones.forEach(z => {
            const key = `${z.city}-${z.name}`;
            if (seen[key]) {
                duplicates.push(z);
            } else {
                seen[key] = z._id;
            }
            console.log(`- ${z.name} (${z.city}) [ID: ${z._id}] Lambda: ${z.metrics?.lambda}`);
        });

        if (duplicates.length > 0) {
            console.log(`\n⚠️ Found ${duplicates.length} duplicate zones!`);
            duplicates.forEach(d => console.log(`  Duplicate: ${d.name} (${d.city}) [ID: ${d._id}]`));
        } else {
            console.log('\n✅ No duplicate zones found based on Name+City.');
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

checkZones();
