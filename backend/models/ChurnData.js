/**
 * ChurnData Model - Stores churn prediction data
 */

const mongoose = require('mongoose');

const keyDriverSchema = new mongoose.Schema({
    factor: { type: String, required: true },
    impact: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
    description: { type: String, required: true }
}, { _id: false });

const actionTakenSchema = new mongoose.Schema({
    action: { type: String, required: true },
    date: { type: Date, default: Date.now },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    notes: { type: String },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' }
});

const churnDataSchema = new mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    predictionDate: { type: Date, default: Date.now },
    churnProbability: { type: Number, required: true, min: 0, max: 100 },
    riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
    keyDrivers: [keyDriverSchema],
    recommendations: [{ type: String }],
    actionsTaken: [actionTakenSchema],
    outcome: { type: String, enum: ['pending', 'retained', 'churned'], default: 'pending' },
    outcomeDate: { type: Date },
    modelVersion: { type: String, default: '1.0.0' }
}, { timestamps: true });

// Calculate risk level before save
churnDataSchema.pre('save', function (next) {
    if (this.churnProbability >= 85) this.riskLevel = 'critical';
    else if (this.churnProbability >= 70) this.riskLevel = 'high';
    else if (this.churnProbability >= 40) this.riskLevel = 'medium';
    else this.riskLevel = 'low';
    next();
});

// Update customer after prediction saved
churnDataSchema.post('save', async function (doc) {
    const Customer = mongoose.model('Customer');
    await Customer.findByIdAndUpdate(doc.customerId, {
        churnProbability: doc.churnProbability,
        churnRisk: doc.riskLevel,
        lastPredictionDate: doc.predictionDate
    });
});

module.exports = mongoose.model('ChurnData', churnDataSchema);
