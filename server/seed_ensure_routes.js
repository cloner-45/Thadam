const mongoose = require('mongoose');
const User = require('./models/User');
const Lot = require('./models/Lot');
const Item = require('./models/Item');
const Zone = require('./models/Zone');
const config = require('./config');

const ensureRoutes = async () => {
    try {
        await mongoose.connect(config.MONGO_URI);
        console.log('✅ MongoDB Connected');

        // 1. Find a Manager
        const manager = await User.findOne({ role: 'manager' });
        if (!manager) {
            console.log('❌ No manager found.');
            process.exit(1);
        }
        console.log(`👤 Processing for Manager: ${manager.name}`);

        // 2. Find All Drivers
        const drivers = await User.find({ role: 'driver' });
        console.log(`Found total ${drivers.length} drivers in DB.`);

        // 3. Find Zone
        const zones = await Zone.find({ managerId: manager._id });
        let defaultZoneId = zones.length > 0 ? zones[0]._id : null;
        if (!defaultZoneId) {
            const anyZone = await Zone.findOne();
            if (anyZone) defaultZoneId = anyZone._id;
        }

        // 4. Check & Assign
        for (const driver of drivers) {
            // Fix Manager Assignment if missing
            if (!driver.managerId) {
                console.log(`⚠️ Driver ${driver.name} has no manager. Assigning to ${manager.name}...`);
                driver.managerId = manager._id;
                await driver.save();
            } else if (driver.managerId.toString() !== manager._id.toString()) {
                // Skip if assigned to another manager, unless we want to supersede.
                // For now, we only touch our drivers or unassigned ones.
                continue;
            }

            const activeLot = await Lot.findOne({
                driverId: driver._id,
                status: { $in: ['assigned', 'on-route', 'in-progress'] }
            });

            if (activeLot) {
                console.log(`🔹 Driver ${driver.name} has active Lot: ${activeLot._id}`);
            } else {
                console.log(`🔸 Driver ${driver.name} has NO active Lot. Creating dummy data...`);

                const newLot = new Lot({
                    zoneId: defaultZoneId,
                    driverId: driver._id,
                    status: 'assigned',
                    stopsCount: 2,
                    estimatedEffort: 50,
                    location: { lat: 11.0168, lng: 76.9558 },
                    fairnessParams: { burdenScore: 1.0 }
                });
                await newLot.save();

                const dummyItems = [
                    {
                        lotId: newLot._id,
                        name: "Dummy Parcel A",
                        address: "123 Main St",
                        coordinates: { lat: 11.0168, lng: 76.9558 },
                        customerName: "Auto User A",
                        customerPhone: "0000000000",
                        status: 'pending'
                    },
                    {
                        lotId: newLot._id,
                        name: "Dummy Parcel B",
                        address: "456 Side Ave",
                        coordinates: { lat: 11.0200, lng: 76.9600 },
                        customerName: "Auto User B",
                        customerPhone: "1111111111",
                        status: 'pending'
                    }
                ];
                await Item.insertMany(dummyItems);

                await User.findByIdAndUpdate(driver._id, { status: 'on-route' });
                console.log(`✅ Created Lo t ${newLot._id} with 2 items for ${driver.name}`);
            }
        }

        console.log('🏁 Check Complete');
        process.exit(0);

    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

ensureRoutes();
