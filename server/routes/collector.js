const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const Delivery = require('../models/Delivery');
const User = require('../models/User');

// Collector only routes
router.use(auth, checkRole(['collector']));

const Lot = require('../models/Lot');
const Zone = require('../models/Zone');

// Get all zones for selection
router.get('/zones', async (req, res) => {
    try {
        const zones = await Zone.find().populate('managerId', 'name');
        res.json(zones);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a new Lot (Task) 
router.post('/lots', async (req, res) => {
    try {
        const { zoneId, stopsCount, estimatedEffort, burdenScore } = req.body;
        const newLot = new Lot({
            zoneId,
            stopsCount: stopsCount || 5,
            estimatedEffort: estimatedEffort || 40,
            fairnessParams: {
                burdenScore: burdenScore || 20,
                weatherFactor: 1.0,
                trafficFactor: 1.0
            },
            status: 'unassigned'
        });
        await newLot.save();
        res.json(newLot);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all deliveries created by this collector
router.get('/deliveries', async (req, res) => {
    try {
        const deliveries = await Delivery.find({ collectorId: req.user.id }).populate('driverId', 'name email');
        res.json(deliveries);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get available drivers
router.get('/drivers', async (req, res) => {
    try {
        const drivers = await User.find({ role: 'driver', status: 'available' });
        res.json(drivers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Assign delivery to driver
router.patch('/deliveries/:id/assign', async (req, res) => {
    try {
        const { driverId } = req.body;
        const delivery = await Delivery.findById(req.params.id);
        if (!delivery) return res.status(404).json({ msg: 'Delivery not found' });

        delivery.driverId = driverId;
        delivery.status = 'in-transit';
        delivery.updatedAt = Date.now();
        await delivery.save();

        // Update driver status
        await User.findByIdAndUpdate(driverId, { status: 'on-route' });

        res.json(delivery);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Hierarchical Dashboard & Fairness Aggregation ---

// Get Analytics for all managed zones
router.get('/dashboard-stats', async (req, res) => {
    try {
        const zones = await Zone.find({ collectorId: req.user.id }).populate('managerId', 'name');
        const collector = await User.findById(req.user.id);

        const stats = await Promise.all(zones.map(async (zone) => {
            const drivers = await User.find({ managerId: zone.managerId });

            // Calculate Current Zone Workload
            const totalStops = drivers.reduce((sum, d) => sum + (d.currentEffort?.stops || 0), 0);
            const avgStops = drivers.length > 0 ? totalStops / drivers.length : 0;

            // For now, burdenRatio is relative to a system-wide constant or dynamic fleet mean
            // Let's assume global mean is 20 for Coimbatore simulation
            const globalMeanMock = 20;
            const zoneB = avgStops / globalMeanMock;

            // Fairness Score (FS) at Zone Level
            const zoneFS = (0.7 * (1 - (zoneB - 1))) * 100; // Inverse of burden deviation

            // Update Zone Metrics in DB for persistence
            await Zone.findByIdAndUpdate(zone._id, {
                'metrics.burdenRatio': zoneB,
                'metrics.fairnessScore': zoneFS,
                $push: { 'metrics.ledger': { date: new Date(), score: zoneFS } }
            });

            return {
                zoneId: zone._id,
                name: zone.name,
                manager: zone.managerId?.name,
                driverCount: drivers.length,
                avgStops: avgStops.toFixed(1),
                burdenRatio: zoneB.toFixed(2),
                fairnessScore: zoneFS.toFixed(0),
                lambda: zone.metrics?.lambda || 0.5,
                ledger: zone.metrics?.ledger || []
            };
        }));

        res.json({
            collectorName: collector.name,
            globalLambda: collector.globalLambda,
            zones: stats
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Collector Override: Rebalance Workload (Move unassigned lots between zones)
router.post('/rebalance', async (req, res) => {
    try {
        const { lotId, targetZoneId } = req.body;
        const lot = await Lot.findByIdAndUpdate(lotId, { zoneId: targetZoneId }, { new: true });
        res.json({ msg: 'Lot rebalanced to new zone', lot });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Global Collector Lambda
router.put('/global-lambda', async (req, res) => {
    try {
        const { lambda } = req.body;
        await User.findByIdAndUpdate(req.user.id, { globalLambda: parseFloat(lambda) });
        res.json({ msg: 'Global Optimization Control Updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Specific Zone Lambda (Collector Override Authority)
router.put('/zone/:id/lambda', async (req, res) => {
    try {
        const { lambda } = req.body;
        await Zone.findByIdAndUpdate(req.params.id, { 'metrics.lambda': parseFloat(lambda) });
        res.json({ msg: 'Zone Empathy Adjusted by Collector' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
