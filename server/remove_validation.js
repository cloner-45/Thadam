const { MongoClient } = require('mongodb');
require('dotenv').config();

async function removeValidation() {
    const client = new MongoClient(process.env.MONGO_URI);
    try {
        await client.connect();
        const db = client.db('thadam');

        console.log('Removing validator from "users" collection...');
        await db.command({
            collMod: 'users',
            validator: {},
            validationLevel: 'off'
        });
        console.log('✅ Validator removed successfully!');

        // Check other collections while we are at it
        const collections = ['zones', 'lots', 'items', 'deliveries'];
        for (const col of collections) {
            try {
                await db.command({
                    collMod: col,
                    validator: {},
                    validationLevel: 'off'
                });
                console.log(`✅ Validator removed from "${col}" (if it existed)`);
            } catch (e) {
                // Collection might not exist, ignore
            }
        }

    } catch (err) {
        console.error('❌ Error removing validator:', err);
    } finally {
        await client.close();
    }
}

removeValidation();
