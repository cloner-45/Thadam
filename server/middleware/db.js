const mongoose = require('mongoose');
const config = require('../config');

/**
 * Middleware to ensure MongoDB is connected.
 * This helps with cold starts in serverless environments like Vercel.
 */
const connectDB = async (req, res, next) => {
    if (mongoose.connection.readyState >= 1) {
        return next();
    }

    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(config.MONGO_URI, {
            retryWrites: true,
            connectTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        });
        console.log('✅ MongoDB connected successfully');
        next();
    } catch (err) {
        console.error('❌ MongoDB Connection Error Details:');
        console.error(err);
        res.status(500).json({
            error: 'Database connection failed',
            details: err.message
        });
    }
};

module.exports = connectDB;
