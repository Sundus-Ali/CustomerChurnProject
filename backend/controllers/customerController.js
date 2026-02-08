const Customer = require('../models/Customer')

// @desc    Get all customers from MongoDB (Dataset 4)
// @route   GET /api/customers
// @access  Private
exports.getCustomers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page, 10) || 1
        const limit = parseInt(req.query.limit, 10) || 25
        const skip = (page - 1) * limit

        // Build query
        let query = {}

        // If user role is 'user', only show their own customer data
        if (req.user.role === 'user') {
            query.userId = req.user._id
        }

        // Search filter
        if (req.query.search) {
            const searchRegex = new RegExp(req.query.search, 'i')
            query.$or = [
                { customerId: searchRegex },
                { gender: searchRegex },
                { contract: searchRegex },
                { internetService: searchRegex },
                { paymentMethod: searchRegex }
            ]
        }

        // Risk filter
        if (req.query.risk && req.query.risk !== 'all') {
            query.churnRisk = req.query.risk
        }

        // Status filter
        if (req.query.status && req.query.status !== 'all') {
            query.churnStatus = req.query.status
        }

        // Contract filter
        if (req.query.contract && req.query.contract !== 'all') {
            query.contract = req.query.contract
        }

        // Internet service filter
        if (req.query.internetService && req.query.internetService !== 'all') {
            query.internetService = req.query.internetService
        }

        // Execute query
        const total = await Customer.countDocuments(query)
        const customers = await Customer.find(query)
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            count: customers.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: customers
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
exports.getCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.findById(req.params.id)

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            })
        }

        // If user role is 'user', only allow access to their own customer data
        if (req.user.role === 'user' && customer.userId?.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this customer data'
            })
        }

        res.status(200).json({
            success: true,
            data: customer
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private/Admin
exports.createCustomer = async (req, res, next) => {
    try {
        // Calculate risk level
        req.body.churnRisk = calculateRiskLevel(req.body)
        req.body.churnStatus = req.body.churn === 'Yes' ? 'churned' : 'active'

        // If user role is 'user', link customer to their account
        if (req.user.role === 'user') {
            req.body.userId = req.user._id
        }

        const customer = await Customer.create(req.body)

        res.status(201).json({
            success: true,
            data: customer
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private/Admin
exports.updateCustomer = async (req, res, next) => {
    try {
        // Recalculate risk level if relevant fields changed
        if (req.body.contract || req.body.tenure || req.body.monthlyCharges ||
            req.body.internetService || req.body.techSupport) {
            const existingCustomer = await Customer.findById(req.params.id)
            const updatedData = { ...existingCustomer.toObject(), ...req.body }
            req.body.churnRisk = calculateRiskLevel(updatedData)
        }

        if (req.body.churn) {
            req.body.churnStatus = req.body.churn === 'Yes' ? 'churned' : 'active'
        }

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            })
        }

        res.status(200).json({
            success: true,
            data: customer
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private/Admin
exports.deleteCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id)

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            })
        }

        res.status(200).json({
            success: true,
            data: {}
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get customer statistics
// @route   GET /api/customers/stats
// @access  Private
exports.getCustomerStats = async (req, res, next) => {
    try {
        // Build match stage based on user role
        const matchStage = req.user.role === 'user'
            ? { $match: { userId: req.user._id } }
            : { $match: {} }

        const stats = await Customer.aggregate([
            matchStage,
            {
                $group: {
                    _id: null,
                    totalCustomers: { $sum: 1 },
                    churnedCustomers: {
                        $sum: { $cond: [{ $eq: ['$churn', 'Yes'] }, 1, 0] }
                    },
                    activeCustomers: {
                        $sum: { $cond: [{ $eq: ['$churn', 'No'] }, 1, 0] }
                    },
                    avgMonthlyCharges: { $avg: '$monthlyCharges' },
                    avgTenure: { $avg: '$tenure' },
                    totalRevenue: { $sum: '$totalCharges' }
                }
            }
        ])

        const result = stats[0] || {
            totalCustomers: 0,
            churnedCustomers: 0,
            activeCustomers: 0,
            avgMonthlyCharges: 0,
            avgTenure: 0,
            totalRevenue: 0
        }

        result.churnRate = result.totalCustomers > 0
            ? ((result.churnedCustomers / result.totalCustomers) * 100).toFixed(2)
            : 0

        res.status(200).json({
            success: true,
            data: result
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get customers by risk level distribution
// @route   GET /api/customers/risk-distribution
// @access  Private
exports.getRiskDistribution = async (req, res, next) => {
    try {
        // Build match stage based on user role
        const matchStage = req.user.role === 'user'
            ? { $match: { userId: req.user._id } }
            : { $match: {} }

        const distribution = await Customer.aggregate([
            matchStage,
            {
                $group: {
                    _id: '$churnRisk',
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    risk: '$_id',
                    count: 1,
                    _id: 0
                }
            }
        ])

        res.status(200).json({
            success: true,
            data: distribution
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Export customers to Excel/CSV format
// @route   GET /api/customers/export
// @access  Private
exports.exportCustomers = async (req, res, next) => {
    try {
        // Build query
        let query = {}

        // If user role is 'user', only export their own customer data
        if (req.user.role === 'user') {
            query.userId = req.user._id
        }

        // Optional filters
        if (req.query.risk && req.query.risk !== 'all') {
            query.churnRisk = req.query.risk
        }
        if (req.query.status && req.query.status !== 'all') {
            query.churnStatus = req.query.status
        }
        if (req.query.contract && req.query.contract !== 'all') {
            query.contract = req.query.contract
        }

        // Get all customers matching the query (no pagination)
        const customers = await Customer.find(query)
            .select('-__v -createdAt -updatedAt')
            .sort({ customerId: 1 })

        // Format data for export
        const exportData = customers.map(customer => ({
            'Customer ID': customer.customerId,
            'Gender': customer.gender,
            'Senior Citizen': customer.seniorCitizen === 1 ? 'Yes' : 'No',
            'Partner': customer.partner,
            'Dependents': customer.dependents,
            'Tenure (Months)': customer.tenure,
            'Phone Service': customer.phoneService,
            'Multiple Lines': customer.multipleLines,
            'Internet Service': customer.internetService,
            'Online Security': customer.onlineSecurity,
            'Online Backup': customer.onlineBackup,
            'Device Protection': customer.deviceProtection,
            'Tech Support': customer.techSupport,
            'Streaming TV': customer.streamingTV,
            'Streaming Movies': customer.streamingMovies,
            'Contract': customer.contract,
            'Paperless Billing': customer.paperlessBilling,
            'Payment Method': customer.paymentMethod,
            'Monthly Charges': customer.monthlyCharges,
            'Total Charges': customer.totalCharges,
            'Churn Status': customer.churn,
            'Churn Risk': customer.churnRisk?.toUpperCase()
        }))

        res.status(200).json({
            success: true,
            count: exportData.length,
            data: exportData
        })
    } catch (error) {
        next(error)
    }
}

// Helper function to calculate risk level
function calculateRiskLevel(customer) {
    let riskScore = 0

    // High risk factors
    if (customer.contract === 'Month-to-month') {
        riskScore += 30
    }
    if (customer.tenure < 12) {
        riskScore += 20
    }
    if (customer.monthlyCharges > 70) {
        riskScore += 15
    }
    if (customer.internetService === 'Fiber optic') {
        riskScore += 10
    }
    if (customer.techSupport === 'No') {
        riskScore += 10
    }
    if (customer.onlineSecurity === 'No') {
        riskScore += 10
    }
    if (customer.paperlessBilling === 'Yes') {
        riskScore += 5
    }

    // Determine risk level
    if (riskScore >= 60) {
        return 'critical'
    } else if (riskScore >= 40) {
        return 'high'
    } else if (riskScore >= 20) {
        return 'medium'
    } else {
        return 'low'
    }
}

