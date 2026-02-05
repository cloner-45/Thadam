const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

const testApi = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');

        // 1. Find an Admin to login
        let admin = await User.findOne({ role: 'admin' });
        if (!admin) {
            console.log('No admin found. Creating temp admin...');
            admin = await User.create({
                name: 'Temp Admin',
                email: 'tempadmin@test.com',
                password: '123', // plain text for login mocked? No backend uses bcrypt.
                // We can't easily login without knowing the plain password of existing admin.
                // So we create one with known password.
                role: 'admin'
            });
            // Hash password? The backend expects hashed in DB, but login compares. 
            // Better to force create a token if we can or use a known user.
            // Actually, let's just use the fact that I can modify the DB.
            // I'll create an admin with a known hashed password (hash for '123')
            const bcrypt = require('bcryptjs');
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash('123', salt);
            admin.password = hash;
            await admin.save();
        }

        // 2. Login
        console.log(`Logging in as ${admin.email}...`);
        // Assuming /api/auth/login exists
        let token;
        try {
            const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
                email: admin.email,
                password: '123'
            });
            token = loginRes.data.token;
            console.log('Login successful. Token obtained.');
        } catch (e) {
            console.error('Login failed:', e.response?.data || e.message);
            return;
        }

        // 3. Fetch Managers
        console.log('Fetching managers...');
        const res = await axios.get('http://localhost:5000/api/admin/managers', {
            headers: { 'x-auth-token': token }
        });

        console.log('\n--- API RESPONSE ---');
        console.log(JSON.stringify(res.data, null, 2));

    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await mongoose.disconnect();
    }
};

testApi();
