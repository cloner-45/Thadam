const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

const testRoutes = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');

        // 1. Find an Admin (or create one) for token
        let admin = await User.findOne({ role: 'admin' });
        if (!admin) {
            console.log('Creating temp admin...');
            const bcrypt = require('bcryptjs');
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash('123', salt);
            admin = await User.create({
                name: 'Temp Admin',
                email: 'tempadmin2@test.com',
                password: hash,
                role: 'admin'
            });
        }

        // 2. Login
        let token;
        try {
            const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
                email: admin.email,
                password: '123'
            });
            token = loginRes.data.token;
            console.log('Login successful.');
        } catch (e) {
            console.error('Login failed:', e.response?.data || e.message);
            // Try updating password if login fails (maybe created with different pwd)
            const bcrypt = require('bcryptjs');
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash('123', salt);
            admin.password = hash;
            await admin.save();
            const loginRes2 = await axios.post('http://localhost:5000/api/auth/login', {
                email: admin.email,
                password: '123'
            });
            token = loginRes2.data.token;
            console.log('Relogin successful.');
        }

        // 3. Get a Manager ID
        const manager = await User.findOne({ role: 'manager' });
        if (!manager) {
            console.log('No manager found to test with.');
            return;
        }
        console.log(`Testing with Manager ID: ${manager._id}`);

        // 4. Test Drivers Route
        try {
            const url = `http://localhost:5000/api/admin/manager/${manager._id}/drivers`;
            console.log(`GET ${url}`);
            const res = await axios.get(url, { headers: { 'x-auth-token': token } });
            console.log(`✅ Drivers Route Response Status: ${res.status}`);
            console.log(`   Data length: ${res.data.length}`);
        } catch (e) {
            console.error(`❌ Drivers Route Failed: ${e.response?.status} - ${e.message}`);
        }

        // 5. Test Zones Route
        try {
            const url = `http://localhost:5000/api/admin/manager/${manager._id}/zones`;
            console.log(`GET ${url}`);
            const res = await axios.get(url, { headers: { 'x-auth-token': token } });
            console.log(`✅ Zones Route Response Status: ${res.status}`);
            console.log(`   Data length: ${res.data.length}`);
        } catch (e) {
            console.error(`❌ Zones Route Failed: ${e.response?.status} - ${e.message}`);
        }

    } catch (err) {
        console.error('Script Error:', err.message);
    } finally {
        await mongoose.disconnect();
    }
};

const testPing = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        let admin = await User.findOne({ role: 'admin' });
        if (!admin) return console.log('No admin');

        let token;
        try {
            const loginRes = await axios.post('http://localhost:5000/api/auth/login', { email: admin.email, password: '123' });
            token = loginRes.data.token;
        } catch (e) {
            console.log('Login failed');
            return;
        }

        console.log('Testing PING...');
        try {
            const res = await axios.get('http://localhost:5000/api/admin/ping', { headers: { 'x-auth-token': token } });
            console.log('✅ PING SUCCESS:', res.data);
        } catch (e) {
            console.log('❌ PING FAILED:', e.response?.status, e.message);
        }
    } catch (e) { console.error(e); } finally { await mongoose.disconnect(); }
}

testRoutes().then(testPing);

