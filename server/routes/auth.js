const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const config = require('../config');

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        console.log(`[REGISTER ATTEMPT] Email: ${email}, Role: ${role}`);

        if (!name || !email || !password || !role) {
            return res.status(400).json({ msg: 'Please enter all fields' });
        }

        const validRoles = ['admin', 'manager', 'driver', 'collector'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ msg: 'Invalid role selected' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role,
            // Default location for drivers (Coimbatore Ukkadam)
            location: role === 'driver' ? { lat: 10.9968, lng: 76.9655 } : undefined
        });

        const savedUser = await newUser.save();
        console.log(`[REGISTER SUCCESS] User: ${savedUser.name} (${savedUser.role})`);

        const token = jwt.sign(
            { id: savedUser._id, role: savedUser.role },
            config.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: {
                id: savedUser._id,
                name: savedUser.name,
                email: savedUser.email,
                role: savedUser.role
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`[LOGIN ATTEMPT] Email: ${email}`);

        const user = await User.findOne({ email });
        if (!user) {
            console.log(`[LOGIN FAIL] User not found: ${email}`);
            return res.status(400).json({ msg: 'User does not exist' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log(`[LOGIN FAIL] Password mismatch for: ${email}`);
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        console.log(`[LOGIN SUCCESS] User: ${user.name} (${user.role})`);

        const token = jwt.sign(
            { id: user._id, role: user.role },
            config.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Seed Initial Admin (For development)
router.post('/seed', async (req, res) => {
    try {
        const adminExists = await User.findOne({ role: 'admin' });
        if (adminExists) return res.status(400).json({ msg: 'Admin already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        const newAdmin = new User({
            name: 'System Admin',
            email: 'admin@logistics.com',
            password: hashedPassword,
            role: 'admin'
        });

        await newAdmin.save();

        // Seed a Collector
        const collectorPassword = await bcrypt.hash('collector123', salt);
        const newCollector = new User({
            name: 'Main Collector',
            email: 'collector@logistics.com',
            password: collectorPassword,
            role: 'collector'
        });
        await newCollector.save();

        // Seed a Manager
        const managerPassword = await bcrypt.hash('manager123', salt);
        const newManager = new User({
            name: 'Fleet Manager',
            email: 'manager@logistics.com',
            password: managerPassword,
            role: 'manager'
        });
        await newManager.save();

        // Seed some Drivers for the manager
        const driverPassword = await bcrypt.hash('driver123', salt);
        const drivers = [
            { name: 'Driver Alpha', email: 'alpha@logistics.com', lat: 28.6139, lng: 77.2090 },
            { name: 'Driver Beta', email: 'beta@logistics.com', lat: 28.6239, lng: 77.2190 }
        ];

        for (const d of drivers) {
            const newDriver = new User({
                name: d.name,
                email: d.email,
                password: driverPassword,
                role: 'driver',
                managerId: newManager._id,
                location: { lat: d.lat, lng: d.lng }
            });
            await newDriver.save();
        }

        res.json({ msg: 'Full system (Admin, Collector, Manager, Drivers) seeded successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Get current user profile
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
