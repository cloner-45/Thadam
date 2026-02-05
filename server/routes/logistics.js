const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const Zone = require('../models/Zone');
const Lot = require('../models/Lot');
const Item = require('../models/Item');
const Route = require('../models/Route');
const User = require('../models/User');

// All logistics routes require authentication
router.use(auth);

// ZONES
router.get('/zones', async (req, res) => {
    try {
        const zones = await Zone.find().populate('managerId', 'name email city');
        res.json(zones);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/zone', checkRole(['admin', 'collector']), async (req, res) => {
    try {
        const { name, city, managerId } = req.body;
        const newZone = new Zone({ name, city, managerId });
        await newZone.save();
        res.json(newZone);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// LOTS
router.get('/lots', async (req, res) => {
    try {
        const lots = await Lot.find()
            .populate('zoneId')
            .populate('driverId', 'name email');
        res.json(lots);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/lot', checkRole(['admin', 'collector', 'manager']), async (req, res) => {
    try {
        const { zoneId, driverId, status } = req.body;
        const newLot = new Lot({
            zoneId,
            driverId: driverId || null,
            status: status || 'unassigned',
            stopsCount: 0,
            estimatedEffort: 0
        });
        await newLot.save();
        res.json(newLot);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ITEMS (Stops)
router.get('/items', async (req, res) => {
    try {
        const items = await Item.find().populate({
            path: 'lotId',
            populate: { path: 'zoneId' }
        });
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/item', checkRole(['admin', 'collector', 'manager']), async (req, res) => {
    try {
        const { lotId, name, address, coordinates, customerName, customerPhone, deliveryTime } = req.body;

        const newItem = new Item({
            lotId,
            name,
            address,
            coordinates,
            customerName,
            customerPhone,
            deliveryTime,
            status: 'pending'
        });

        await newItem.save();

        // Update Lot stops count
        await Lot.findByIdAndUpdate(lotId, { $inc: { stopsCount: 1 } });

        res.json(newItem);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ROUTES
router.get('/routes', async (req, res) => {
    try {
        const routes = await Route.find().populate('driverId', 'name email');
        res.json(routes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE Utility
router.delete('/:type/:id', checkRole(['admin', 'collector']), async (req, res) => {
    try {
        const { type, id } = req.params;
        let result;

        switch (type) {
            case 'zone':
                result = await Zone.findByIdAndDelete(id);
                break;
            case 'lot':
                result = await Lot.findByIdAndDelete(id);
                // Also delete items in lot?
                await Item.deleteMany({ lotId: id });
                break;
            case 'item':
                const item = await Item.findById(id);
                if (item) {
                    await Lot.findByIdAndUpdate(item.lotId, { $inc: { stopsCount: -1 } });
                    result = await Item.findByIdAndDelete(id);
                }
                break;
            default:
                return res.status(400).json({ error: 'Invalid type' });
        }

        res.json({ msg: `${type} deleted successfully` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
