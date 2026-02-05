const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
    lotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lot', required: true },
    name: { type: String, required: true }, // Product name
    address: { type: String, required: true },
    coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
    },
    customerName: String,
    customerPhone: String,
    deliveryTime: String, // e.g., "14:00 - 16:00"
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    },
    deliveryProof: String, // URL or signature
    failureReason: String
});

module.exports = mongoose.model('Item', ItemSchema);
