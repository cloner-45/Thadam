const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

const debugBee = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('Connected to DB');

        const bee = await User.findOne({ name: { $regex: /bee/i } });
        if (!bee) {
            console.log('❌ Driver "Bee" not found!');
        } else {
            console.log('✅ Found Driver "Bee":');
            console.log(`   ID: ${bee._id}`);
            console.log(`   Manager ID: ${bee.managerId}`);
            console.log(`   Role: ${bee.role}`);
            console.log(`   Status: ${bee.status}`);
            console.log(`   Duty Status: ${bee.dutyStatus}`);
            console.log(`   Location:`, bee.location);
        }

        const managers = await User.find({ role: 'manager' });
        console.log('\n📋 Available Managers:');
        managers.forEach(m => {
            console.log(`   - ${m.name} (${m._id})`);
        });

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

debugBee();
