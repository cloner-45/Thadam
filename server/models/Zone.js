const mongoose = require('mongoose');

const ZoneSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        enum: ['Central', 'North', 'East', 'South', 'West']
    },
    city: { type: String, required: true }, // e.g., "Coimbatore"
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    collectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Aggregated Zone-Level Metrics
    metrics: {
        fairnessScore: { type: Number, default: 100 },
        burdenRatio: { type: Number, default: 1.0 },
        lambda: { type: Number, default: 0.5 }, // Zone-level empathy dial
        ledger: [{ date: Date, score: Number }] // For zone fairness graphs
    },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Zone', ZoneSchema);
