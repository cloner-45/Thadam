const mongoose = require('mongoose');
const config = require('./config');
const fs = require('fs');

const testConnection = async () => {
    try {
        console.log('URI:', config.MONGO_URI);
        await mongoose.connect(config.MONGO_URI, {
            serverSelectionTimeoutMS: 5000
        });
        console.log('✅ Connected successfully!');
        fs.writeFileSync('db_result.txt', 'SUCCESS', 'utf8');
        process.exit(0);
    } catch (err) {
        console.error('❌ Connection failed:');
        console.error(err);
        fs.writeFileSync('db_result.txt', `FAILURE: ${err.message}\n\nSTACK: ${err.stack}`, 'utf8');
        process.exit(1);
    }
};

testConnection();
