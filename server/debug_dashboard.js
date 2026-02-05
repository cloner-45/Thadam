const mongoose = require('mongoose');
const User = require('./models/User');
const Lot = require('./models/Lot');
const Item = require('./models/Item');
const config = require('./config');

async function debugDashboard() {
    try {
        await mongoose.connect(config.MONGO_URI);
        console.log('Connected to DB');

        const managers = await User.find({ role: 'manager' });
        console.log(`Found ${managers.length} managers`);

        for (const m of managers) {
            console.log(`Manager: ${m.name} (${m.email}), ZoneId: ${m.zoneId}`);
        }

        const lots = await Lot.find({});
        const output = [];
        output.push(`--- DATA START ---`);
        for (const l of lots) {
            const items = await Item.find({ lotId: l._id });
            output.push(`Lot ID: ${l._id} | Status: '${l.status}' | Zone: ${l.zoneId} | Items: ${items.length}`);
        }
        output.push(`--- DATA END ---`);
        console.log(output.join('\n'));

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.connection.close();
    }
}

debugDashboard();
