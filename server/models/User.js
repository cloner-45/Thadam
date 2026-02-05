const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Role Hierarchy
    role: { type: String, enum: ['admin', 'manager', 'driver', 'collector'], required: true },
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // For Drivers
    collectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // For Managers/Zones
    city: { type: String }, // For Managers (e.g., "Coimbatore")

    // Fairness Hierarchy
    lambda: { type: Number, default: 0.5 }, // Empathy Dial (Manager/Zone level)
    globalLambda: { type: Number, default: 0.5 }, // Global Empathy Dial (Collector level)

    globalAlpha: { type: Number, default: 0.7 }, // Global weight for today's effort
    globalBeta: { type: Number, default: 0.3 }, // Global weight for historical burden

    // Fairness Metrics - Core components for FS/B calculation
    currentEffort: {
        distance: { type: Number, default: 0 },
        trafficFactor: { type: Number, default: 1.0 },
        stops: { type: Number, default: 0 },
        parkingDifficulty: { type: Number, default: 1.0 } // 1-5 scale
    },
    historicalTotalEffort: { type: Number, default: 0 },
    fleetAvgEffort: { type: Number, default: 100 }, // Cached fleet mean

    workloadScore: { type: Number, default: 0 },
    historicalBurden: { type: Number, default: 0 }, // Beta component
    burdenRatio: { type: Number, default: 0 }, // Today's B_i
    pointsScored: { type: Number, default: 0 }, // Gamification
    currentZone: { type: String, default: 'Downtown' }, // Live Zone
    status: { type: String, enum: ['available', 'on-route', 'resting'], default: 'available' },
    vehicleHealth: { type: Number, default: 100 },

    // Real-time Tracking (Preserved for Dashboard functionality)
    dutyStatus: { type: String, enum: ['off-duty', 'on-duty'], default: 'off-duty' },
    location: {
        lat: { type: Number, default: 10.9968 },
        lng: { type: Number, default: 76.9655 } // Coimbatore Ukkadam
    },
    locationUpdatedAt: { type: Date },

    // Driver Specific
    shifts: [{
        slot: String, // "9-12", "12:45-16:45", "17:30-20:30"
        date: { type: Date, default: Date.now },
        selected: { type: Boolean, default: false }
    }],
    resignationStatus: {
        active: { type: Boolean, default: false },
        reason: String,
        date: Date
    },

    // New Hierarchy Fields
    zoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
    metrics: {
        fairnessScore: { type: Number, default: 100 },
        burdenRatio: { type: Number, default: 0 },
        completedLots: { type: Number, default: 0 },
        dailyTrend: [{ date: Date, score: Number }] // For the ledger graph
    },

    // Permissions
    canManualAssign: { type: Boolean, default: false },
    canEditLambda: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
