const mongoose = require('mongoose');
const Lot = require('./models/Lot');
const config = require('./config');

async function fixLotStatus() {
    try {
        await mongoose.connect(config.MONGO_URI);
        console.log('Connected to DB');

        const result = await Lot.updateMany(
            { status: 'created' },
            { $set: { status: 'unassigned' } }
        );

        console.log(`Updated ${result.modifiedCount} lots from 'created' to 'unassigned'`);

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.connection.close();
    }
}

fixLotStatus();
