const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function listManagers() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const managers = await User.find({ role: 'manager' }).select('name email _id');
        console.log("Registered Managers:");
        console.log(JSON.stringify(managers, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
listManagers();
