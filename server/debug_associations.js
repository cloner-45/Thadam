const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const config = require('./config');
const fs = require('fs');

const debugData = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        let output = '✅ Connected to MongoDB\n';

        const managers = await User.find({ role: 'manager' });
        output += `Found ${managers.length} managers.\n`;

        for (const m of managers) {
            output += `\n------------------------------------------------\n`;
            output += `Manager: ${m.name} (ID: ${m._id})\n`;
            output += `Email: ${m.email}\n`;
            output += `City: ${m.city}\n`;

            // Check Zones
            const zones = await Zone.find({ managerId: m._id });
            output += `  -> Zones Assigned: ${zones.length}\n`;
            zones.forEach(z => output += `     - [Zone] ${z.name} (ID: ${z._id})\n`);

            // Check Drivers
            const drivers = await User.find({ role: 'driver', managerId: m._id });
            output += `  -> Drivers Assigned: ${drivers.length}\n`;
            drivers.forEach(d => output += `     - [Driver] ${d.name} (ID: ${d._id})\n`);
        }

        output += `\n------------------------------------------------\n`;
        const allZones = await Zone.find({});
        output += `Total Zones in DB: ${allZones.length}\n`;
        const allDrivers = await User.find({ role: 'driver' });
        output += `Total Drivers in DB: ${allDrivers.length}\n`;

        fs.writeFileSync('debug_output.txt', output);
        console.log('Debug output written to debug_output.txt');

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

debugData();
