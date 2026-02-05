const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

const resetBurdenRatio = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('Connected to DB');

        const result = await User.updateMany(
            {},
            {
                $set: {
                    burdenRatio: 0,
                    'metrics.burdenRatio': 0
                }
            }
        );

        console.log(`Successfully updated ${result.modifiedCount} users. Burden Ratio initialized to 0.`);
        process.exit(0);
    } catch (err) {
        console.error('Error resetting Burden Ratio:', err);
        process.exit(1);
    }
};

resetBurdenRatio();
