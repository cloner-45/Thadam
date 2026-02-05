const mongoose = require('mongoose');

const ChangeRequestSchema = new mongoose.Schema({
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
        type: String,
        required: true,
        enum: ['LAMBDA_UPDATE', 'MANUAL_ASSIGN_ACCESS', 'LAMBDA_ACCESS']
    },
    requestedValue: { type: Number }, // For Lambda
    reason: { type: String, required: true },
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'PENDING'
    },
    adminResponse: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ChangeRequest', ChangeRequestSchema);
