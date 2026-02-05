const mongoose = require('mongoose');

const RouteSchema = new mongoose.Schema({
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    stops: [{
        address: String,
        coordinates: { lat: Number, lng: Number },
        customerName: String,
        customerPhone: String,
        products: [String], // e.g., ["Laptop", "Mouse"]
        parkingDifficulty: { type: Number, default: 0 }, // 1-5 scale (0 = not rated)
        status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
        deliveredAt: Date
    }],
    status: { type: String, enum: ['assigned', 'accepted', 'completed', 'rebalance-requested'], default: 'assigned' },
    rationale: { type: String, required: true }, // "Why this route was assigned"
    distance: { type: Number, default: 0 },
    estimatedTime: { type: Number, default: 0 },
    fairnessBalance: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Route', RouteSchema);
