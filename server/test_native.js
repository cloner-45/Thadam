const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGO_URI;

async function run() {
    const client = new MongoClient(uri);
    try {
        console.log("Attempting to connect with native driver...");
        await client.connect();
        console.log("✅ Native driver connected successfully!");
        const db = client.db('thadam');
        const collections = await db.listCollections().toArray();
        console.log("Collections:", collections.map(c => c.name));
    } catch (err) {
        console.error("❌ Native driver connection failed:");
        console.error(err);
    } finally {
        await client.close();
    }
}

run();
