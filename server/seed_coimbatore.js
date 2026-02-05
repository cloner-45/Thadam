const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const bcrypt = require('bcryptjs');
const config = require('./config');

const seedCoimbatore = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        const managerEmail = 'manager@logistics.com';
        const manager = await User.findOne({ email: managerEmail, role: 'manager' });

        if (!manager) {
            console.error(`❌ Manager ${managerEmail} not found. Please ensure the manager is created first.`);
            process.exit(1);
        }

        console.log(`📍 Founding data for Manager: ${manager.name} in Coimbatore`);

        // 1. Create 3 Zones (Must match model enum: ['Central', 'North', 'East', 'South', 'West'])
        const zoneNames = ['North', 'Central', 'South'];
        const createdZones = [];

        for (const name of zoneNames) {
            let zone = await Zone.findOne({ name, city: 'Coimbatore' });
            if (!zone) {
                zone = new Zone({
                    name,
                    city: 'Coimbatore',
                    managerId: manager._id
                });
                await zone.save();
                console.log(`✅ Created Zone: ${name}`);
            } else {
                console.log(`ℹ️ Zone ${name} already exists.`);
            }
            createdZones.push(zone);
        }

        // 2. Create 6 Drivers
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        for (let i = 1; i <= 6; i++) {
            const driverEmail = `driver.cbe${i}@thadam.com`;
            let driver = await User.findOne({ email: driverEmail });

            if (!driver) {
                driver = new User({
                    name: `Coimbatore Driver ${i}`,
                    email: driverEmail,
                    password: hashedPassword,
                    role: 'driver',
                    managerId: manager._id,
                    city: 'Coimbatore',
                    status: 'available',
                    dutyStatus: 'on-duty'
                });
                await driver.save();
                console.log(`✅ Created Driver: ${driver.name} (${driverEmail})`);
            } else {
                console.log(`ℹ️ Driver ${driverEmail} already exists.`);
            }
        }

        console.log('✨ Seeding Completed Successfully for Coimbatore!');

    } catch (err) {
        console.error('❌ Seeding Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

seedCoimbatore();
