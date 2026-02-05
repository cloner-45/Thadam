const mongoose = require('mongoose');
const Lot = require('./models/Lot');
const Item = require('./models/Item');
const config = require('./config');

const populateItems = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('✅ Connected to MongoDB');

        const lots = await Lot.find({});
        console.log(`Checking ${lots.length} lots for missing items...`);

        for (const lot of lots) {
            const count = await Item.countDocuments({ lotId: lot._id });
            if (count === 0) {
                console.log(`⚠️ Lot ${lot._id} has 0 items. Creating ${lot.stopsCount || 5} dummy items...`);

                const itemsToCreate = [];
                // Use lot location or default center if not set
                const baseLat = lot.location?.lat || 13.0827;
                const baseLng = lot.location?.lng || 80.2707;

                for (let i = 0; i < (lot.stopsCount || 5); i++) {
                    // Slight random offset for realism
                    const lat = baseLat + (Math.random() - 0.5) * 0.05;
                    const lng = baseLng + (Math.random() - 0.5) * 0.05;

                    itemsToCreate.push({
                        lotId: lot._id,
                        name: `Package #${Math.floor(Math.random() * 1000)}`,
                        address: `${Math.floor(Math.random() * 100)} Main St, Neighborhood ${String.fromCharCode(65 + i)}`,
                        coordinates: { lat, lng },
                        customerName: `Customer ${i + 1}`,
                        customerPhone: '555-0123',
                        deliveryTime: '09:00 - 18:00',
                        status: 'pending'
                    });
                }

                await Item.insertMany(itemsToCreate);
                console.log(`✅ Created ${itemsToCreate.length} items for Lot ${lot._id}`);
            } else {
                console.log(`✓ Lot ${lot._id} has ${count} items.`);
            }
        }

        console.log('✅ Item Population Complete. Driver Dashboard should now show routes.');

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

populateItems();
