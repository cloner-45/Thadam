const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
const Item = require('./models/Item');
const config = require('./config');

const fixData = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        // 1. Get the First Manager
        const manager = await User.findOne({ role: 'manager' });
        if (!manager) {
            console.log('❌ No manager found. Creating default manager...');
            const newManager = await User.create({
                name: 'System Admin',
                email: 'admin@logistics.com',
                password: '$2a$10$X7.123', // dummy hash
                role: 'manager',
                lambda: 0.5,
                city: 'Coimbatore'
            });
            console.log('Created Manager:', newManager.email);
            // Recursively call with new manager
            return fixData();
        }
        console.log(`🎯 Targeted Manager: ${manager.name} (${manager._id})`);

        // 2. Assign ALL Zones to this Manager
        const zones = await Zone.find({});
        if (zones.length === 0) {
            console.log('Creating default zones...');
            await Zone.create([
                { name: 'North Zone', city: 'Coimbatore', managerId: manager._id },
                { name: 'South Zone', city: 'Coimbatore', managerId: manager._id },
                { name: 'East Zone', city: 'Coimbatore', managerId: manager._id }
            ]);
        } else {
            console.log(`Updating ${zones.length} zones to manager ${manager.name}...`);
            await Zone.updateMany({}, { managerId: manager._id });
        }

        // 3. Assign ALL Drivers to this Manager
        const drivers = await User.find({ role: 'driver' });
        if (drivers.length === 0) {
            console.log('Creating default drivers...');
            await User.create([
                { name: 'Driver A', email: 'driverA@test.com', password: '123', role: 'driver', managerId: manager._id },
                { name: 'Driver B', email: 'driverB@test.com', password: '123', role: 'driver', managerId: manager._id }
            ]);
        } else {
            console.log(`Updating ${drivers.length} drivers to manager ${manager.name}...`);
            await User.updateMany({ role: 'driver' }, { managerId: manager._id });
        }

        // 4. Ensure some delivered packages exist for stats
        const relevantZones = await Zone.find({ managerId: manager._id });
        if (relevantZones.length > 0) {
            const zId = relevantZones[0]._id;
            let lot = await Lot.findOne({ zoneId: zId });
            if (!lot) {
                lot = await Lot.create({
                    zoneId: zId,
                    stopsCount: 10,
                    status: 'completed'
                });
            }

            const itemCount = await Item.countDocuments({ lotId: lot._id, status: 'completed' });
            if (itemCount < 5) {
                console.log('Creating completed items for stats...');
                await Item.create([
                    { lotId: lot._id, status: 'completed', address: '123 St', customerName: 'A' },
                    { lotId: lot._id, status: 'completed', address: '456 St', customerName: 'B' },
                    { lotId: lot._id, status: 'completed', address: '789 St', customerName: 'C' }
                ]);
            }
        }

        console.log('✅ Data fixed! Dashboard stats should now be populated.');

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

fixData();
