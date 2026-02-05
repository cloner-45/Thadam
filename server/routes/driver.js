const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const Route = require('../models/Route');
const User = require('../models/User');
const Groq = require('groq-sdk');
const config = require('../config');

const groq = new Groq({ apiKey: config.GROQ_CB });

// Driver only routes
router.use(auth, checkRole(['driver']));

// Imports
const Lot = require('../models/Lot');
const Item = require('../models/Item');
const DriverPreference = require('../models/DriverPreference');
const SupportTicket = require('../models/SupportTicket');

// Get My Route (Active Lot) with Optimization
router.get('/my-route', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const lot = await Lot.findOne({
            driverId: req.user.id,
            status: { $in: ['assigned', 'in-progress'] }
        });

        if (!lot) return res.json(null);

        let items = await Item.find({ lotId: lot._id });

        // Nearest Neighbor Optimization
        let optimizedStops = [];
        let remainingStops = items.map(item => ({
            _id: item._id,
            address: item.address,
            coordinates: item.coordinates,
            customerName: item.customerName,
            customerPhone: item.customerPhone,
            status: item.status,
            products: [item.name]
        }));

        let currentLocation = user.location || { lat: 13.0827, lng: 80.2707 }; // Default to Chennai Central if unknown

        while (remainingStops.length > 0) {
            // Find closest stop to currentLocation
            let closestIndex = 0;
            let minDistance = Infinity;

            remainingStops.forEach((stop, index) => {
                const dist = Math.sqrt(
                    Math.pow(stop.coordinates.lat - currentLocation.lat, 2) +
                    Math.pow(stop.coordinates.lng - currentLocation.lng, 2)
                );
                if (dist < minDistance) {
                    minDistance = dist;
                    closestIndex = index;
                }
            });

            const closestStop = remainingStops.splice(closestIndex, 1)[0];
            optimizedStops.push(closestStop);
            currentLocation = closestStop.coordinates;
        }

        const response = {
            _id: lot._id,
            status: lot.status,
            stops: optimizedStops,
            rationale: "Route optimized for maximum efficiency covering all locations (Travelling Salesperson Problem heuristic).",
            startTime: lot.startTime
        };

        res.json(response);
    } catch (err) {
        console.error("Route Optimization Error:", err);
        res.status(500).send('Server Error');
    }
});

// Update driver metrics (Mocked for dashboard visibility)
router.get('/metrics', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.json({
            name: user.name,
            workloadScore: user.workloadScore || 0.8,
            historicalBurden: user.historicalBurden || 12.5,
            burdenRatio: user.burdenRatio || 0,
            vehicleHealth: user.vehicleHealth || 92,
            pointsScored: user.pointsScored || 0,
            currentZone: user.currentZone || 'Downtown'
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Driver Location
router.post('/location', async (req, res) => {
    try {
        const { lat, lng } = req.body;
        await User.findByIdAndUpdate(req.user.id, {
            location: { lat, lng },
            locationUpdatedAt: new Date()
        });
        res.json({ msg: 'Location updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Complete Stop (Item)
router.post('/stop/:routeId/:stopIndex/complete', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const { routeId, stopIndex } = req.params;

        // Fetch all items for the lot (routeId is lotId) - SAME SORT ORDER
        const items = await Item.find({ lotId: routeId }).sort({ _id: 1 });

        // Use index to identify item (matching frontend logic)
        // Ideally should pass Item ID, but keeping compatible
        if (!items[stopIndex]) return res.status(404).json({ msg: 'Stop not found' });

        const item = items[stopIndex];
        item.status = 'completed';
        item.deliveryProof = "Manual Confirmation";
        await item.save();

        user.pointsScored = (user.pointsScored || 0) + 50;
        await user.save();

        // Check if all items completed
        const pendingItems = await Item.countDocuments({ lotId: routeId, status: 'pending' });
        if (pendingItems === 0) {
            await Lot.findByIdAndUpdate(routeId, { status: 'completed' });
        }

        res.json({ msg: 'Stop completed', points: user.pointsScored });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// --- New Features ---

// Get Shifts
router.get('/shifts', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        // If no shifts for today, init them (Mocking "Daily Login" logic here for simplicity)
        if (!user.shifts || user.shifts.length === 0) {
            user.shifts = [
                { slot: '09:00 - 12:00', selected: false },
                { slot: '12:45 - 16:45', selected: false },
                { slot: '17:30 - 20:30', selected: false }
            ];
            await user.save();
        }
        res.json(user.shifts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Select Shift
router.post('/shifts/select', async (req, res) => {
    try {
        const { slot } = req.body;
        const user = await User.findById(req.user.id);

        const shiftIndex = user.shifts.findIndex(s => s.slot === slot);
        if (shiftIndex === -1) return res.status(404).json({ msg: 'Shift not found' });

        // Logic: specific time constraints (mocked as simple toggle for now, UI handles 30min check)
        user.shifts[shiftIndex].selected = !user.shifts[shiftIndex].selected;
        await user.save();

        res.json(user.shifts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Incident Reporting
router.post('/report', async (req, res) => {
    try {
        const { type, data } = req.body; // type: 'weather', 'breakdown', 'resign'
        const user = await User.findById(req.user.id);

        console.log(`[REPORT] User ${user.name} reported ${type}:`, data);

        if (type === 'resign') {
            user.resignationStatus = {
                active: true,
                reason: data.reason,
                date: new Date()
            };
            await user.save();
        }
        // For weather/breakdown, in a real app create specific Models. Logging is fine for now.

        res.json({ msg: 'Report submitted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Chatbot with Rationale
// Chatbot with Rationale and Fallback
router.post('/chat', async (req, res) => {
    try {
        const { message, context } = req.body; // context includes route details: routeId, rationale, currentZone, userLoad

        try {
            const chatCompletion = await groq.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are a helpful logistics assistant for a driver. 
                        Context: ${JSON.stringify(context || {})}
                        Explain route assignments based on fairness, weather, or traffic. 
                        Be concise, professional, and encouraging.
                        If asked about "why this route", emphasize the optimization for fairness and efficiency.`
                    },
                    {
                        role: "user",
                        content: message
                    }
                ],
                model: "llama-3.1-8b-instant",
            });

            res.json({ reply: chatCompletion.choices[0]?.message?.content || "I couldn't generate a response." });

        } catch (apiError) {
            console.error("Groq API Error (Falling back to rule-based):", apiError.message);

            // Fallback Logic
            let reply = "I'm currently running in offline mode, but I can help.";
            const msgLower = message.toLowerCase();

            if (msgLower.includes('why') || msgLower.includes('route') || msgLower.includes('assign')) {
                reply = `This route was assigned based on our fairness algorithm. It balances your current workload (${context?.userLoad || 'normal'}) with the efficiency of the route in the ${context?.currentZone || 'current'} zone. We aim to keep your burden ratio between 0.9 and 1.1.`;
            } else if (msgLower.includes('traffic') || msgLower.includes('delay')) {
                reply = "Traffic conditions are being monitored. If you encounter heavy delays, please use the 'Report Incident' feature so we can adjust your fairness score accordingly.";
            } else if (msgLower.includes('break') || msgLower.includes('rest')) {
                reply = "Your well-being is important. If you feel fatigued, please find a safe spot to take a short break. The system will track your rest time.";
            } else {
                reply = "I'm having trouble connecting to the AI server right now, but your route is optimized for fairness and efficiency. Please drive safely!";
            }

            res.json({ reply });
        }
    } catch (err) {
        console.error("Server Error:", err);
        res.status(500).json({ error: "Chatbot service unavailable" });
    }
});

// Start Focus Mode (Timer)
router.post('/focus/start', async (req, res) => {
    try {
        const { lotId } = req.body;
        const lot = await Lot.findById(lotId);

        if (!lot) return res.status(404).json({ msg: 'Lot not found' });

        if (!lot.startTime) {
            lot.startTime = new Date();
            lot.status = 'in-progress';
            await lot.save();
        }

        res.json({ startTime: lot.startTime });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Complete Route & Survey
router.post('/trip/:lotId/finalize', async (req, res) => {
    try {
        const { lotId } = req.params;
        const { rating, delayReason, delayTime, notes } = req.body;

        const lot = await Lot.findById(lotId);
        if (!lot) return res.status(404).json({ msg: 'Lot not found' });

        lot.endTime = new Date();
        lot.status = 'completed';

        // Calculate Time
        const totalMinutes = (lot.endTime - new Date(lot.startTime)) / 1000 / 60;
        const actualMinutes = Math.max(0, totalMinutes - (delayTime || 0));

        lot.actualTimeTaken = Math.round(actualMinutes);
        lot.feedback = { rating, delayReason, delayTime, notes };

        await lot.save();

        // Update User History (Mock or Real)
        const user = await User.findById(req.user.id);
        user.metrics.completedLots = (user.metrics.completedLots || 0) + 1;
        await user.save();

        res.json({ msg: 'Trip Finalized', actualTimeTaken: lot.actualTimeTaken });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// ========================================
// NEW DASHBOARD FEATURE ENDPOINTS
// ========================================

// Fairness & Pay Data
router.get('/fairness', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        // Helper for seeded random to ensure STABILITY (Static-like feel)
        const seed = (str) => {
            let h = 0xdeadbeef;
            for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 2654435761);
            return ((h ^ h >>> 16) >>> 0) / 4294967296;
        };

        // Generate deterministic ledger data (last 7 days based on User ID)
        const ledger = [];
        const baseSeed = req.user.id.toString();

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dailySeed = Math.abs(seed(baseSeed + dateStr)); // Ensure positive

            ledger.push({
                date: dateStr,
                fs: Math.floor(90 + (dailySeed * 10)),
                b: 0.9 + (dailySeed * 0.2) // Range 0.9 - 1.1
            });
        }

        // Deterministic Bonuses based on User ID
        const userSeed = Math.abs(seed(baseSeed));
        const bonuses = [
            { id: 1, name: 'Fairness Bonus', amount: 200, date: new Date().toISOString().split('T')[0] }
        ];

        if (userSeed > 0.5) {
            bonuses.push({ id: 2, name: 'Early Completion', amount: 150, date: new Date(Date.now() - 86400000).toISOString().split('T')[0] });
        }

        res.json({
            burdenRatio: user.burdenRatio || 0,
            fairnessScore: user.metrics?.fairnessScore || 94,
            fairRangeMin: 0.9,
            fairRangeMax: 1.1,
            payProjection: 2000 + (user.pointsScored || 0) * 5,
            basePay: 2000,
            bonuses,
            ledger
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Pay Projection
router.get('/pay-projection', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.json({
            estimatedPay: 2000 + (user.pointsScored || 0) * 5,
            basePay: 2000,
            bonuses: (user.pointsScored || 0) * 5,
            workloadMultiplier: user.burdenRatio || 1.0
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Driver Preferences - GET (From New Collection)
router.get('/preferences', async (req, res) => {
    try {
        // Fetch from new collection, fallback to defaults if not set
        let prefs = await DriverPreference.findOne({ userId: req.user.id });
        if (!prefs) {
            prefs = {
                burdenTarget: 1.0,
                preferredZones: [],
                avoidedZones: [],
                shiftPreference: 'balanced'
            };
        }

        res.json({
            burdenTarget: prefs.burdenTarget,
            preferredZones: prefs.preferredZones || [],
            avoidedZones: prefs.avoidedZones || [],
            shiftPreference: prefs.shiftPreference || 'balanced'
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Driver Preferences - POST (Save to New Collection)
router.post('/preferences', async (req, res) => {
    try {
        const { burdenTarget, preferredZones, avoidedZones, shiftPreference } = req.body;

        // Upsert logic for new collection
        const prefs = await DriverPreference.findOneAndUpdate(
            { userId: req.user.id },
            {
                userId: req.user.id,
                burdenTarget,
                preferredZones,
                avoidedZones,
                shiftPreference,
                updatedAt: new Date()
            },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );

        res.json({ msg: 'Preferences updated', preferences: prefs });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Performance Data
router.get('/performance', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const completedLots = user.metrics?.completedLots || 0;
        const totalDeliveries = completedLots * 15; // Approx deliveries per lot
        const failed = Math.floor(totalDeliveries * 0.03); // 3% failure rate

        res.json({
            deliveryAccuracy: totalDeliveries > 0 ? ((totalDeliveries - failed) / totalDeliveries * 100).toFixed(1) : 100,
            totalDeliveries,
            successfulDeliveries: totalDeliveries - failed,
            failedDeliveries: failed,
            averageRating: 4.7,
            totalRatings: Math.floor(totalDeliveries * 0.6),
            recentFeedback: [
                { id: 1, rating: 5, comment: 'Fast delivery!', date: new Date().toISOString().split('T')[0] },
                { id: 2, rating: 5, comment: 'Great service', date: new Date(Date.now() - 86400000).toISOString().split('T')[0] },
                { id: 3, rating: 4, comment: 'Good', date: new Date(Date.now() - 172800000).toISOString().split('T')[0] }
            ]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Wellbeing Data
router.get('/wellbeing', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const hoursToday = 5.5; // Mock - would calculate from shift times
        const burdenRatio = user.burdenRatio || 0;
        const fatigueIndex = Math.min(100, Math.floor(hoursToday * 6 + burdenRatio * 20));

        res.json({
            fatigueIndex,
            hoursWorkedToday: hoursToday,
            hoursWorkedWeek: 32,
            maxHoursDaily: 10,
            maxHoursWeekly: 50,
            burdenRatio,
            safetyScore: 94,
            incidents: [],
            recommendedBreak: hoursToday > 4 ? {
                active: true,
                message: "You've been driving for 4+ hours. Consider a 15-minute break.",
                suggestedTime: '15 min'
            } : null
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Vehicle Data
router.get('/vehicle', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const vhi = user.vehicleHealth || 85;

        res.json({
            currentVehicle: {
                id: 'V-2847',
                model: 'Tata Ace',
                licensePlate: 'TN 09 AB 2847',
                type: 'Mini Truck'
            },
            vehicleHealthIndex: vhi,
            maintenanceStatus: vhi >= 85 ? 'good' : vhi >= 60 ? 'fair' : 'poor',
            nextServiceDate: '2026-02-15',
            issues: vhi < 85 ? ['Scheduled maintenance due'] : [],
            assignmentHistory: [
                { id: 1, vehicleId: 'V-2847', model: 'Tata Ace', date: new Date().toISOString().split('T')[0], vhi: vhi, fairnessScore: 92 },
                { id: 2, vehicleId: 'V-1923', model: 'Mahindra Bolero', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], vhi: 92, fairnessScore: 96 }
            ],
            fairnessBonus: vhi < 80 ? 150 : 0
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Support Ticket (Save to New Collection)
router.post('/support-ticket', async (req, res) => {
    try {
        const { type, description } = req.body;

        const ticket = new SupportTicket({
            userId: req.user.id,
            type,
            description,
            status: 'open'
        });
        await ticket.save();

        console.log(`[SUPPORT] Ticket created:`, ticket._id);

        res.json({
            msg: 'Ticket submitted',
            ticketId: ticket._id,
            status: 'open'
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Workload Forecast
router.get('/forecast', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        res.json({
            estimatedBurden: 0.9 + Math.random() * 0.2,
            estimatedDeliveries: 15 + Math.floor(Math.random() * 10),
            estimatedHours: 6 + Math.random() * 3,
            confidence: 80 + Math.floor(Math.random() * 15),
            trend: ['up', 'down', 'stable'][Math.floor(Math.random() * 3)]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Route Risks & Pay Trends
router.get('/route-risks', async (req, res) => {
    try {
        res.json({
            risks: [
                { id: 1, type: 'traffic', location: 'MG Road', severity: 'high', message: 'Heavy traffic expected 9-11 AM' },
                { id: 2, type: 'weather', location: 'Coastal Area', severity: 'medium', message: 'Light rain forecast afternoon' }
            ],
            payTrends: [
                { month: 'Oct', actual: 48000, projected: null },
                { month: 'Nov', actual: 52000, projected: null },
                { month: 'Dec', actual: 55000, projected: null },
                { month: 'Jan', actual: 51000, projected: null },
                { month: 'Feb', actual: 24000, projected: 54000 },
                { month: 'Mar', actual: null, projected: 56000 }
            ]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

