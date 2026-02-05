const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

// Realistic Coimbatore coordinates for drivers
const coimbatoreLocations = [
    { name: "Gandhipuram", lat: 11.0183, lng: 76.9644 },
    { name: "RS Puram", lat: 11.0124, lng: 76.9456 },
    { name: "Peelamedu", lat: 11.0256, lng: 77.0123 },
    { name: "Saibaba Colony", lat: 11.0274, lng: 76.9432 },
    { name: "Singanallur", lat: 11.0049, lng: 77.0267 },
    { name: "Ukkadam", lat: 10.9925, lng: 76.9614 },
];

const updateLocations = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('Connected to DB\n');

        const drivers = await User.find({ role: 'driver' });

        console.log(`Found ${drivers.length} drivers. Updating locations...\n`);

        for (let i = 0; i < drivers.length; i++) {
            const driver = drivers[i];
            const location = coimbatoreLocations[i % coimbatoreLocations.length];

            await User.findByIdAndUpdate(driver._id, {
                location: { lat: location.lat, lng: location.lng },
                locationUpdatedAt: new Date()
            });

            console.log(`✅ ${driver.name} → ${location.name} (${location.lat}, ${location.lng})`);
        }

        console.log('\n🎉 All driver locations updated to Coimbatore!');
        console.log('\nNote: These will be overwritten when drivers log in and');
        console.log('grant location permission (real GPS tracking).');

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

updateLocations();
