const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

const checkLocations = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('Connected to DB\n');

        const drivers = await User.find({ role: 'driver' });

        console.log('=== Driver Locations ===\n');

        for (const driver of drivers) {
            console.log(`📍 ${driver.name}:`);
            console.log(`   Lat: ${driver.location?.lat}`);
            console.log(`   Lng: ${driver.location?.lng}`);
            console.log(`   Last Updated: ${driver.locationUpdatedAt || 'Never'}`);
            console.log('');
        }

        // Check if all have default Delhi coordinates
        const defaultLat = 28.6139;
        const defaultLng = 77.2090;

        const withDefaultLocation = drivers.filter(d =>
            d.location?.lat === defaultLat && d.location?.lng === defaultLng
        );

        if (withDefaultLocation.length > 0) {
            console.log(`⚠️  ${withDefaultLocation.length} driver(s) still have DEFAULT Delhi coordinates.`);
            console.log('   These need to be updated when drivers log in and grant location permission.\n');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

checkLocations();
