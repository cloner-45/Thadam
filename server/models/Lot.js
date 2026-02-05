const mongoose = require('mongoose');

const LotSchema = new mongoose.Schema({
    zoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone', required: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Assigned based on fairness
    location: {
        lat: { type: Number },
        lng: { type: Number }
    },
    date: { type: Date, default: Date.now },
    status: {
        type: String,
        enum: ['unassigned', 'assigned', 'at-warehouse', 'on-route', 'in-progress', 'completed'],
        default: 'unassigned'
    },
    stopsCount: { type: Number, default: 0 },
    estimatedEffort: { type: Number, default: 0 },
    fairnessParams: {
        burdenScore: { type: Number, default: 0 },
        weatherFactor: { type: Number, default: 1 },
        trafficFactor: { type: Number, default: 1 }
    }
});

module.exports = mongoose.model('Lot', LotSchema);
