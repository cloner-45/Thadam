const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { auth, checkRole } = require('../middleware/auth');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const Zone = require('../models/Zone');
const Lot = require('../models/Lot');
const Item = require('../models/Item');
const mongoose = require('mongoose');

// Admin only routes
router.use(auth, checkRole(['admin']));

router.get('/ping', (req, res) => res.json({ msg: 'Admin Router Alive', params: req.params }));


// Get Drivers for a Manager
router.get('/manager/:managerId/drivers', async (req, res) => {
    try {
        const { managerId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(managerId)) {
            return res.status(400).json({ error: 'Invalid Manager ID format' });
        }
        console.log(`[Admin] Fetching drivers for manager: ${managerId}`);
        const drivers = await User.find({ role: 'driver', managerId: new mongoose.Types.ObjectId(managerId) });
        res.json(drivers);
    } catch (err) {
        console.error('Fetch Drivers Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Get Zones for a Manager
router.get('/manager/:managerId/zones', async (req, res) => {
    try {
        const { managerId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(managerId)) {
            return res.status(400).json({ error: 'Invalid Manager ID format' });
        }
        console.log(`[Admin] Fetching zones for manager: ${managerId}`);
        const zones = await Zone.find({ managerId: new mongoose.Types.ObjectId(managerId) });
        res.json(zones);
    } catch (err) {
        console.error('Fetch Zones Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Get all managers
router.get('/managers', async (req, res) => {
    try {
        const managers = await User.find({ role: 'manager' }).lean();

        const managersWithStats = await Promise.all(managers.map(async (manager) => {
            const mId = new mongoose.Types.ObjectId(manager._id);

            // Robust Query: Check both ObjectId and String versions
            const query = { managerId: { $in: [mId, mId.toString()] } };

            // 1. Get Zones Count
            const zonesCount = await Zone.countDocuments(query);
            const managerZones = await Zone.find(query).select('_id');
            const zoneIds = managerZones.map(z => z._id);

            // 2. Get Drivers Count
            const driversCount = await User.countDocuments({ role: 'driver', managerId: { $in: [mId, mId.toString()] } });

            // 3. Get Total Packages Delivered
            const lots = await Lot.find({ zoneId: { $in: zoneIds } }).select('_id');
            const lotIds = lots.map(l => l._id);

            const deliveredPackages = await Item.countDocuments({
                lotId: { $in: lotIds },
                status: 'completed'
            });

            console.log(`[Stats Debug] Manager: ${manager.name} | Zones: ${zonesCount} | Drivers: ${driversCount} | Pkgs: ${deliveredPackages}`);

            return {
                ...manager,
                stats: {
                    zones: zonesCount,
                    drivers: driversCount,
                    deliveredPackages
                }
            };
        }));

        res.json(managersWithStats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create manager
router.post('/manager', async (req, res) => {
    try {
        const { name, email, password, lambda } = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newManager = new User({
            name,
            email,
            password: hashedPassword,
            role: 'manager',
            lambda: lambda || 0.5
        });
        await newManager.save();

        await AuditLog.create({
            action: 'MANAGER_CREATED',
            details: `Created manager ${name} (${email})`,
            performedBy: req.user._id
        });

        res.json(newManager);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update manager lambda
router.put('/manager/:id/lambda', async (req, res) => {
    try {
        const { lambda } = req.body;
        const manager = await User.findByIdAndUpdate(
            req.params.id,
            { lambda },
            { new: true }
        );

        await AuditLog.create({
            action: 'LAMBDA_UPDATED',
            details: `Updated lambda for manager ${manager.name} to ${lambda}`,
            performedBy: req.user._id
        });

        res.json(manager);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update manager city
router.put('/manager/:id/city', async (req, res) => {
    try {
        const { city } = req.body;
        const manager = await User.findByIdAndUpdate(
            req.params.id,
            { city },
            { new: true }
        );

        await AuditLog.create({
            action: 'CITY_ASSIGNED',
            details: `Assigned city ${city} to manager ${manager.name}`,
            performedBy: req.user._id
        });

        res.json(manager);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Create driver (Admin)
router.post('/driver', async (req, res) => {
    try {
        const { name, email, password, managerId } = req.body;

        if (!managerId || managerId === "") {
            return res.status(400).json({ error: 'Please select a manager for this driver.' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'A user with this email already exists.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newDriver = new User({
            name,
            email,
            password: hashedPassword,
            role: 'driver',
            managerId
        });
        await newDriver.save();
        res.json(newDriver);
    } catch (err) {
        console.error('Admin Driver Creation Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Get System KPIs (Mocked for now)
router.get('/kpis', async (req, res) => {
    res.json({
        avgDeliveryTime: 42,
        fairnessScoreVariance: 0.12,
        driverRetentionRate: 94,
        empathyDial: 0.7
    });
});

// Get Audit Logs
router.get('/audit-logs', async (req, res) => {
    try {
        const logs = await AuditLog.find()
            .populate('performedBy', 'name email')
            .sort({ timestamp: -1 })
            .limit(50);
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const ChangeRequest = require('../models/ChangeRequest');

// Get Pending Requests
router.get('/requests', async (req, res) => {
    try {
        const requests = await ChangeRequest.find({ status: 'PENDING' })
            .populate('managerId', 'name email')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Approve Request
router.put('/request/:id/approve', async (req, res) => {
    try {
        const request = await ChangeRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ error: 'Request not found' });

        if (request.status !== 'PENDING') {
            return res.status(400).json({ error: 'Request already processed' });
        }

        // Apply Changes
        if (request.type === 'LAMBDA_UPDATE') {
            await User.findByIdAndUpdate(request.managerId, { lambda: request.requestedValue });

            await AuditLog.create({
                action: 'LAMBDA_AUTHORIZED',
                details: `Approved lambda update to ${request.requestedValue} for manager`,
                performedBy: req.user._id
            });
        }
        else if (request.type === 'MANUAL_ASSIGN_ACCESS') {
            await User.findByIdAndUpdate(request.managerId, { canManualAssign: true });

            await AuditLog.create({
                action: 'PERMISSION_GRANTED',
                details: `Granted Manual Assign access`,
                performedBy: req.user._id
            });
        }
        else if (request.type === 'LAMBDA_ACCESS') {
            await User.findByIdAndUpdate(request.managerId, { canEditLambda: true });

            await AuditLog.create({
                action: 'PERMISSION_GRANTED',
                details: `Granted Lambda Edit access`,
                performedBy: req.user._id
            });
        }

        request.status = 'APPROVED';
        request.adminResponse = 'Approved by Admin';
        await request.save();

        res.json(request);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Reject Request
router.put('/request/:id/reject', async (req, res) => {
    try {
        const request = await ChangeRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ error: 'Request not found' });

        request.status = 'REJECTED';
        request.adminResponse = 'Rejected by Admin';
        await request.save();

        res.json(request);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
