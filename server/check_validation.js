const { MongoClient } = require('mongodb');
require('dotenv').config();

async function checkValidation() {
    const client = new MongoClient(process.env.MONGO_URI);
    try {
        await client.connect();
        const db = client.db('thadam');
        const collections = await db.listCollections({ name: 'users' }).toArray();
        if (collections.length > 0 && collections[0].options && collections[0].options.validator) {
            console.log('Validation rules for "users":');
            console.log(JSON.stringify(collections[0].options.validator, null, 2));
        } else {
            console.log('No server-side validation rules found for "users" collection.');
        }
    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

checkValidation();
