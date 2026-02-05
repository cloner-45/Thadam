const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Zone = require('./models/Zone');

dotenv.config();

const seedCoimbatore = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to Database...');

        // 1. Clear existing Coimbatore data if any (optional, but good for clean seed)
        // For this task, we will just create the new entities.

        const salt = await bcrypt.genSalt(10);
        const hashed_password = await bcrypt.hash('password123', salt);

        // 2. Create Coimbatore Collector
        let collector = await User.findOne({ email: 'collector.cbe@fairlog.com' });
        if (!collector) {
            collector = new User({
                name: 'Coimbatore Head Collector',
                email: 'collector.cbe@fairlog.com',
                password: hashed_password,
                role: 'collector',
                globalLambda: 0.6 // Collector-level optimization control
            });
            await collector.save();
            console.log('Collector Created: Coimbatore Head');
        }

        const zones = ['Central', 'North', 'East', 'South', 'West'];

        for (const zoneName of zones) {
            // 3. Create Manager for the zone
            const managerEmail = `manager.${zoneName.toLowerCase()}@fairlog.com`;
            let manager = await User.findOne({ email: managerEmail });

            if (!manager) {
                manager = new User({
                    name: `${zoneName} Zone Manager`,
                    email: managerEmail,
                    password: hashed_password,
                    role: 'manager',
                    collectorId: collector._id,
                    lambda: 0.5 // Zone-level empathy dial
                });
                await manager.save();
                console.log(`Manager Created: ${zoneName} Zone`);
            }

            // 4. Create Zone
            let zone = await Zone.findOne({ name: zoneName, city: 'Coimbatore' });
            if (!zone) {
                zone = new Zone({
                    name: zoneName,
                    city: 'Coimbatore',
                    managerId: manager._id,
                    collectorId: collector._id,
                    metrics: {
                        fairnessScore: 100,
                        burdenRatio: 1.0,
                        lambda: 0.5,
                        ledger: [{ date: new Date(), score: 100 }]
                    }
                });
                await zone.save();
                console.log(`Zone Created: ${zoneName}`);
            }

            // 5. Create 3 Drivers for each zone
            for (let i = 1; i <= 3; i++) {
                const driverEmail = `driver.${i}.${zoneName.toLowerCase()}@fairlog.com`;
                let driver = await User.findOne({ email: driverEmail });
                if (!driver) {
                    driver = new User({
                        name: `${zoneName} Driver ${i}`,
                        email: driverEmail,
                        password: hashed_password,
                        role: 'driver',
                        managerId: manager._id,
                        zoneId: zone._id,
                        currentEffort: { stops: 0, distance: 0 },
                        metrics: {
                            fairnessScore: 100,
                            burdenRatio: 1.0
                        }
                    });
                    await driver.save();
                }
            }
            console.log(`Drivers created for ${zoneName} Zone`);
        }

        console.log('Coimbatore Hierarchy Seeding Complete!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedCoimbatore();
