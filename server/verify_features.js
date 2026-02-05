const mongoose = require('mongoose');
const DriverPreference = require('./models/DriverPreference');
const SupportTicket = require('./models/SupportTicket');
const config = require('./config');

const verify = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        console.log('\n--- Verifying Driver Preferences (Autonomy) ---');
        const prefs = await DriverPreference.find({});
        if (prefs.length === 0) {
            console.log('⚠️ No preferences found yet. (Try saving on the Autonomy page)');
        } else {
            console.log(`✅ Found ${prefs.length} preference records:`);
            prefs.forEach(p => console.log(`   User: ${p.userId}, Target: ${p.burdenTarget}, Zones: ${p.preferredZones.length}`));
        }

        console.log('\n--- Verifying Support Tickets ---');
        const tickets = await SupportTicket.find({});
        if (tickets.length === 0) {
            console.log('⚠️ No support tickets found yet. (Try submitting one on the Support page)');
        } else {
            console.log(`✅ Found ${tickets.length} tickets:`);
            tickets.forEach(t => console.log(`   ID: ${t._id}, Type: ${t.type}, Status: ${t.status}`));
        }

    } catch (err) {
        console.error('❌ Verification Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

verify();
