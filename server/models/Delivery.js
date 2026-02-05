const mongoose = require('mongoose');

const DeliverySchema = new mongoose.Schema({
    pickupAddress: { type: String, required: true },
    deliveryAddress: { type: String, required: true },
    status: { type: String, enum: ['pending', 'collected', 'in-transit', 'delivered'], default: 'pending' },
    collectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    priority: { type: String, enum: ['normal', 'high', 'urgent'], default: 'normal' },
    items: [{ name: String, quantity: Number }],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Delivery', DeliverySchema);
