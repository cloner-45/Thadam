const mongoose = require('mongoose');

const DriverPreferenceSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    burdenTarget: { type: Number, default: 1.0 },
    preferredZones: [String],
    avoidedZones: [String],
    shiftPreference: { type: String, enum: ['light', 'balanced', 'heavy'], default: 'balanced' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DriverPreference', DriverPreferenceSchema, 'Drivers');
