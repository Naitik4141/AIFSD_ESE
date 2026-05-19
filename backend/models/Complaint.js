const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    location: { type: String, required: true },
    status: {
        type: String,
        default: "Pending",
        enum: ["Pending", "In Progress", "Resolved", "Rejected"]
    },
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: false // Allow anonymous or non-linked complaints if needed, but best linked.
    },
    aiAnalysis: {
        urgency: { type: String },
        department: { type: String },
        summary: { type: String },
        autoResponse: { type: String }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
