require('dotenv').config();

const config = {
    PORT: process.env.PORT || 5000,
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET || 'supersecretkey123',
    MAPS_JAVASCRIPT_API: process.env.MAPS_JAVASCRIPT_API || '',
    GROQ_CB: process.env.GROQ_CB || ''
};

if (!config.MONGO_URI) {
    console.error('CRITICAL: MONGO_URI is not defined in environment variables!');
}

module.exports = config;
