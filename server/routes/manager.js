const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { auth, checkRole } = require('../middleware/auth');
const User = require('../models/User');
const Route = require('../models/Route');

// Manager only routes
router.use(auth, checkRole(['manager']));

// Get manager profile (including lambda)
router.get('/profile', async (req, res) => {
    try {
        const manager = await User.findById(req.user.id).select('-password');
        res.json(manager);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update manager's own lambda (deprecated, moving to zone-wise)
router.put('/lambda', async (req, res) => {
    try {
        const { lambda } = req.body;

        const managerUser = await User.findById(req.user.id);
        if (!managerUser.canEditLambda) {
            return res.status(403).json({ error: 'Permission denied. Please request access from Admin.' });
        }

        const manager = await User.findByIdAndUpdate(
            req.user.id,
            { lambda: parseFloat(lambda) },
            { new: true }
        );
        res.json(manager);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET all zones managed by this manager
router.get('/zones', async (req, res) => {
    try {
        const zones = await Zone.find({ managerId: req.user.id });
        res.json(zones);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update λ for a specific zone
router.put('/zone/:id/lambda', async (req, res) => {
    try {
        const { lambda } = req.body;

        const managerUser = await User.findById(req.user.id);
        if (!managerUser.canEditLambda) {
            return res.status(403).json({ error: 'Permission denied. Please request access from Admin.' });
        }

        const zone = await Zone.findByIdAndUpdate(
            req.params.id,
            { 'metrics.lambda': parseFloat(lambda) },
            { new: true }
        );
        res.json(zone);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Recalculate and fetch drivers with Fairness Metrics
router.get('/drivers', async (req, res) => {
    try {
        const drivers = await User.find({ role: 'driver', managerId: req.user.id });
        const admin = await User.findOne({ role: 'admin' }); // Get global alpha/beta
        const alpha = admin?.globalAlpha || 0.7;
        const beta = admin?.globalBeta || 0.3;

        // 1. Calculate Today's Effort for each driver
        const effortMap = drivers.map(d => {
            const effort = ((d.currentEffort?.distance || 0) * (d.currentEffort?.trafficFactor || 1)) +
                ((d.currentEffort?.stops || 0) * (d.currentEffort?.parkingDifficulty || 1));
            return { id: d._id, effort };
        });

        // 2. Calculate Fleet Average Effort
        const totalEffort = effortMap.reduce((sum, item) => sum + item.effort, 0);
        const meanEffort = drivers.length > 0 ? totalEffort / drivers.length : 1;

        // 3. Compute B and FS for each driver
        const updatedDrivers = await Promise.all(drivers.map(async (d) => {
            const myEffort = effortMap.find(e => e.id.equals(d._id)).effort;

            // Burden Ratio B_i
            const B = meanEffort > 0 ? myEffort / meanEffort : 0;

            // Historical Burden Ratio
            const historicalAvg = d.fleetAvgEffort || 100;
            const histB = d.historicalTotalEffort / (historicalAvg > 0 ? historicalAvg : 1);

            // Fairness Score FS_i = alpha * (effort) + beta * (histB)
            // Normalizing effort for FS (just for visibility scale 0-100)
            const FS = (alpha * (myEffort / 10)) + (beta * histB * 10);

            // Update DB with computed values
            return await User.findByIdAndUpdate(d._id, {
                $set: {
                    burdenRatio: B,
                    'metrics.fairnessScore': FS,
                    'metrics.burdenRatio': B,
                    fleetAvgEffort: meanEffort
                }
            }, { new: true });
        }));

        res.json(updatedDrivers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create driver
router.post('/driver', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newDriver = new User({
            name, email, password: hashedPassword, role: 'driver', managerId: req.user.id
        });
        await newDriver.save();
        res.json(newDriver);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Assign Route
router.post('/assign-route', async (req, res) => {
    try {
        const { driverId, stops, rationale, distance, estimatedTime } = req.body;
        const newRoute = new Route({
            driverId,
            managerId: req.user.id,
            stops,
            rationale,
            distance,
            estimatedTime,
            status: 'assigned'
        });
        await newRoute.save();

        // Update driver status
        await User.findByIdAndUpdate(driverId, { status: 'on-route' });

        res.json(newRoute);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const Lot = require('../models/Lot');
const Item = require('../models/Item');
const Zone = require('../models/Zone');
const ChangeRequest = require('../models/ChangeRequest');

// Create a Change Request (Lambda or Manual Assign)
router.post('/request', async (req, res) => {
    try {
        const { type, requestedValue, reason } = req.body;

        const newRequest = new ChangeRequest({
            managerId: req.user.id,
            type,
            requestedValue,
            reason
        });

        await newRequest.save();
        res.json(newRequest);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get My Requests
router.get('/requests', async (req, res) => {
    try {
        const requests = await ChangeRequest.find({ managerId: req.user.id }).sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get unassigned lots for manager's zones
router.get('/unassigned-lots', async (req, res) => {
    try {
        const manager = await User.findById(req.user.id);
        const lots = await Lot.find({
            status: 'unassigned'
        }).populate('zoneId');

        // Filter lots that belong to cities/zones managed by this manager
        // (Simplification: if manager has a zoneId, only show that zone's lots)
        const filteredLots = manager.zoneId ? lots.filter(l => l.zoneId?._id.equals(manager.zoneId)) : lots;

        res.json(filteredLots);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Manual Assignment
router.post('/assign-lot', async (req, res) => {
    try {
        const { lotId, driverId } = req.body;

        const lot = await Lot.findByIdAndUpdate(lotId, {
            driverId,
            status: 'assigned'
        }, { new: true });

        // Update driver status
        await User.findByIdAndUpdate(driverId, {
            status: 'on-route'
        });

        res.json(lot);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Auto-Assignment Engine (Zone-Aware λ)
router.post('/auto-assign', async (req, res) => {
    try {
        const manager = await User.findById(req.user.id);
        // Fallback global lambda
        const globalLambda = manager.lambda || 0.5;

        const unassignedLots = await Lot.find({ status: 'unassigned' }).populate('zoneId');
        // Allow assignment to drivers who are available or already on-route
        const drivers = await User.find({
            role: 'driver',
            managerId: req.user.id,
            status: { $in: ['available', 'on-route'] }
        });

        if (unassignedLots.length === 0 || drivers.length === 0) {
            return res.status(400).json({ msg: 'No unassigned lots or available drivers.' });
        }

        // Local pool to track real-time changes during the loop
        let driverPool = drivers.map(d => ({
            ...d.toObject(),
            tempStops: d.currentEffort?.stops || 0,
            tempBurden: d.metrics?.burdenRatio || 1.0
        }));

        const assignments = [];
        const calculationLogs = [];

        for (const lot of unassignedLots) {
            let bestCandidateIdx = -1;
            let minZ = Infinity;
            const lotLogs = {
                lotId: lot._id,
                lotDetails: { stops: lot.stopsCount, burden: lot.fairnessParams?.burdenScore || 20 },
                candidates: []
            };

            // Calculate current fleet mean for dynamic updates
            const currentTotalStops = driverPool.reduce((sum, d) => sum + d.tempStops, 0);
            const fleetMeanStops = currentTotalStops / driverPool.length || 1;

            for (let i = 0; i < driverPool.length; i++) {
                const driver = driverPool[i];

                // 1. Distance Metric (Simulated for now, could be routing API)
                const distanceMock = 2 + (Math.random() * 5); // Base distance + variance

                // 2. Real-time Imbalance (based on their LOAD in this specific batch)
                // If they already took a lot in this loop, tempStops is higher
                const currentImbalance = driver.tempStops / (fleetMeanStops || 1);

                // 3. Score Calculation (Z) - Use Zone-specific λ if available
                const currentLambda = lot.zoneId?.metrics?.lambda ?? globalLambda;
                const Z = ((1 - currentLambda) * distanceMock) + (currentLambda * currentImbalance);

                lotLogs.candidates.push({
                    driverName: driver.name,
                    distance: distanceMock.toFixed(2),
                    imbalance: currentImbalance.toFixed(2),
                    score: Z.toFixed(2)
                });

                if (Z < minZ) {
                    minZ = Z;
                    bestCandidateIdx = i;
                }
            }

            if (bestCandidateIdx !== -1) {
                const winner = driverPool[bestCandidateIdx];
                const preview = req.body.preview === true;

                // Apply Assignment to DB (Only if NOT preview)
                if (!preview) {
                    lot.driverId = winner._id;
                    lot.status = 'assigned';
                    await lot.save();

                    // Increment workload in database
                    await User.findByIdAndUpdate(winner._id, {
                        $inc: { 'currentEffort.stops': lot.stopsCount || 5 },
                        $set: { status: 'on-route' }
                    });
                }

                // IMPORTANT: Update local memory so next lot sees this driver as "more burdened"
                winner.tempStops += (lot.stopsCount || 5);
                winner.tempBurden = winner.tempStops / (fleetMeanStops || 1);

                assignments.push({
                    lotId: lot._id,
                    driverName: winner.name,
                    metricUsed: `Imbalance: ${winner.tempBurden.toFixed(2)}`
                });
            }
            calculationLogs.push(lotLogs);
        }

        res.json({
            msg: 'Auto-assignment complete',
            assignments,
            logs: calculationLogs,
            formula: `Z = (1 - λ) * Distance + λ * Imbalance (Zone-Aware)`
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get single driver details with assigned lots
router.get('/driver/:id', async (req, res) => {
    try {
        const driver = await User.findOne({ _id: req.params.id, managerId: req.user.id }).select('-password');
        if (!driver) return res.status(404).json({ msg: 'Driver not found' });

        const lots = await Lot.find({ driverId: driver._id }).populate('zoneId');
        res.json({ driver, lots });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
