const mongoose = require('mongoose');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Lot = require('./models/Lot');
require('dotenv').config();

async function createTasksForFelix() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");

        // 1. Find any manager
        const felix = await User.findOne({ role: 'manager' });
        if (!felix) {
            console.error("No manager found in the system!");
            process.exit(1);
        }
        console.log(`Found manager: ${felix.name} (${felix._id})`);

        // 2. Find a zone belonging to Felix
        let zone = await Zone.findOne({ managerId: felix._id });
        if (!zone) {
            console.log("No zone found for Felix. Creating a default zone 'Chennai Central'.");
            zone = await Zone.create({
                name: 'Chennai Central',
                city: 'Chennai',
                managerId: felix._id
            });
        }
        console.log(`Using zone: ${zone.name} (${zone._id})`);

        // 3. Create 10 unassigned lots
        const lots = [];
        for (let i = 1; i <= 10; i++) {
            lots.push({
                zoneId: zone._id,
                status: 'unassigned',
                fairnessParams: {
                    burdenScore: Math.floor(Math.random() * 50) + 10,
                    weatherFactor: 1.0,
                    trafficFactor: 1.0
                }
            });
        }

        await Lot.insertMany(lots);
        console.log(`Successfully created 10 tasks (lots) for Felix in zone ${zone.name}`);

        process.exit(0);
    } catch (err) {
        process.exit(1);
    }
}
async function listManagers() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const managers = await User.find({ role: 'manager' }).select('name email _id');
        const fs = require('fs');
        fs.writeFileSync('managers.json', JSON.stringify(managers, null, 2));
        process.exit(0);
    } catch (err) {
        process.exit(1);
    }
}
if (process.argv[2] === '--list') {
    listManagers();
} else {
    createTasksForFelix();
}
