const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

const updateManagerCity = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        const email = 'manager@logistics.com';
        const city = 'Coimbatore';

        const manager = await User.findOneAndUpdate(
            { email: email, role: 'manager' },
            { city: city },
            { new: true }
        );

        if (manager) {
            console.log(`✅ Updated ${manager.name} (${manager.email}) to city: ${manager.city}`);
        } else {
            console.log(`❌ Manager with email ${email} not found.`);
        }

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

updateManagerCity();
