const express = require('express');
const cors = require('cors');
const config = require('./config');
const connectDB = require('./middleware/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection Middleware (First Middleware for Cold Start)
app.use(connectDB);

const PORT = config.PORT || 5000;

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/manager', require('./routes/manager'));
app.use('/api/driver', require('./routes/driver'));
app.use('/api/collector', require('./routes/collector'));
app.use('/api/logistics', require('./routes/logistics'));

// Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is healthy' });
});

// For local development
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

// Export for Vercel
module.exports = app;
