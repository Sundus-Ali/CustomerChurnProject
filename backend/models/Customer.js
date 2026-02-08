const mongoose = require('mongoose')

const CustomerSchema = new mongoose.Schema({
    // Link to User account (for customer role users)
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
        index: true
    },
    // Email for linking customer to user account during registration
    email: {
        type: String,
        default: null,
        lowercase: true,
        trim: true
    },
    customerId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Unknown'],
        default: 'Unknown'
    },
    seniorCitizen: {
        type: Boolean,
        default: false
    },
    partner: {
        type: String,
        enum: ['Yes', 'No'],
        default: 'No'
    },
    dependents: {
        type: String,
        enum: ['Yes', 'No'],
        default: 'No'
    },
    tenure: {
        type: Number,
        default: 0,
        min: 0
    },

    // Phone services
    phoneService: {
        type: String,
        enum: ['Yes', 'No'],
        default: 'No'
    },
    multipleLines: {
        type: String,
        enum: ['Yes', 'No', 'No phone service'],
        default: 'No'
    },

    // Internet services
    internetService: {
        type: String,
        enum: ['DSL', 'Fiber optic', 'No'],
        default: 'No'
    },
    onlineSecurity: {
        type: String,
        enum: ['Yes', 'No', 'No internet service'],
        default: 'No'
    },
    onlineBackup: {
        type: String,
        enum: ['Yes', 'No', 'No internet service'],
        default: 'No'
    },
    deviceProtection: {
        type: String,
        enum: ['Yes', 'No', 'No internet service'],
        default: 'No'
    },
    techSupport: {
        type: String,
        enum: ['Yes', 'No', 'No internet service'],
        default: 'No'
    },
    streamingTV: {
        type: String,
        enum: ['Yes', 'No', 'No internet service'],
        default: 'No'
    },
    streamingMovies: {
        type: String,
        enum: ['Yes', 'No', 'No internet service'],
        default: 'No'
    },

    // Billing
    contract: {
        type: String,
        enum: ['Month-to-month', 'One year', 'Two year'],
        default: 'Month-to-month'
    },
    paperlessBilling: {
        type: String,
        enum: ['Yes', 'No'],
        default: 'No'
    },
    paymentMethod: {
        type: String,
        enum: ['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)'],
        default: 'Electronic check'
    },
    monthlyCharges: {
        type: Number,
        default: 0,
        min: 0
    },
    totalCharges: {
        type: Number,
        default: 0,
        min: 0
    },

    // Churn related
    churn: {
        type: String,
        enum: ['Yes', 'No'],
        default: 'No'
    },
    churnStatus: {
        type: String,
        enum: ['active', 'churned', 'at-risk'],
        default: 'active'
    },
    churnRisk: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'low'
    },
    churnScore: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    churnValue: {
        type: Number,
        default: 0
    },
    churnReason: {
        type: String,
        default: ''
    },
    cltv: {
        type: Number,
        default: 0,
        min: 0
    },

    // Location data
    country: {
        type: String,
        default: 'United States'
    },
    state: {
        type: String,
        default: ''
    },
    city: {
        type: String,
        default: ''
    },
    zipCode: {
        type: Number,
        default: 0
    },
    latitude: {
        type: Number,
        default: 0
    },
    longitude: {
        type: Number,
        default: 0
    },
    latLong: {
        type: String,
        default: ''
    },

    // Additional
    count: {
        type: Number,
        default: 1
    }
}, {
    timestamps: true
})

// Indexes for common queries
CustomerSchema.index({ churn: 1 })
CustomerSchema.index({ churnRisk: 1 })
CustomerSchema.index({ churnStatus: 1 })
CustomerSchema.index({ contract: 1 })
CustomerSchema.index({ tenure: 1 })
CustomerSchema.index({ email: 1 }) // Index for email lookups during registration

module.exports = mongoose.model('Customer', CustomerSchema)
