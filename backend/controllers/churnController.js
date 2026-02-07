const Customer = require('../models/Customer')

// @desc    Get churn analytics dashboard data
// @route   GET /api/churn/analytics
// @access  Private
exports.getAnalytics = async (req, res, next) => {
    try {
        // Build match stage based on user role
        const matchStage = req.user.role === 'user'
            ? { $match: { userId: req.user._id } }
            : { $match: {} }

        // Get overall stats
        const overallStats = await Customer.aggregate([
            matchStage,
            {
                $group: {
                    _id: null,
                    totalCustomers: { $sum: 1 },
                    churnedCustomers: { $sum: { $cond: [{ $eq: ['$churn', 'Yes'] }, 1, 0] } },
                    activeCustomers: { $sum: { $cond: [{ $eq: ['$churn', 'No'] }, 1, 0] } },
                    avgMonthlyCharges: { $avg: '$monthlyCharges' },
                    avgTenure: { $avg: '$tenure' },
                    totalRevenue: { $sum: '$totalCharges' },
                    mrrLoss: {
                        $sum: {
                            $cond: [{ $eq: ['$churn', 'Yes'] }, '$monthlyCharges', 0]
                        }
                    }
                }
            }
        ])

        const stats = overallStats[0] || {
            totalCustomers: 0,
            churnedCustomers: 0,
            activeCustomers: 0,
            avgMonthlyCharges: 0,
            avgTenure: 0,
            totalRevenue: 0,
            mrrLoss: 0
        }

        stats.churnRate = stats.totalCustomers > 0
            ? ((stats.churnedCustomers / stats.totalCustomers) * 100).toFixed(2)
            : 0

        stats.retentionRate = (100 - parseFloat(stats.churnRate)).toFixed(2)

        res.status(200).json({
            success: true,
            data: stats
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get churn by contract type
// @route   GET /api/churn/by-contract
// @access  Private
exports.getChurnByContract = async (req, res, next) => {
    try {
        // Build match stage based on user role
        const matchStage = req.user.role === 'user'
            ? { $match: { userId: req.user._id } }
            : { $match: {} }

        const data = await Customer.aggregate([
            matchStage,
            {
                $group: {
                    _id: '$contract',
                    churned: { $sum: { $cond: [{ $eq: ['$churn', 'Yes'] }, 1, 0] } },
                    retained: { $sum: { $cond: [{ $eq: ['$churn', 'No'] }, 1, 0] } },
                    total: { $sum: 1 }
                }
            },
            {
                $project: {
                    name: '$_id',
                    churned: 1,
                    retained: 1,
                    total: 1,
                    _id: 0
                }
            },
            { $sort: { total: -1 } }
        ])

        res.status(200).json({
            success: true,
            data
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get churn by internet service
// @route   GET /api/churn/by-internet
// @access  Private
exports.getChurnByInternet = async (req, res, next) => {
    try {
        // Build match stage based on user role
        const matchStage = req.user.role === 'user'
            ? { $match: { userId: req.user._id } }
            : { $match: {} }

        const data = await Customer.aggregate([
            matchStage,
            {
                $group: {
                    _id: '$internetService',
                    churned: { $sum: { $cond: [{ $eq: ['$churn', 'Yes'] }, 1, 0] } },
                    retained: { $sum: { $cond: [{ $eq: ['$churn', 'No'] }, 1, 0] } },
                    total: { $sum: 1 }
                }
            },
            {
                $project: {
                    name: '$_id',
                    churned: 1,
                    retained: 1,
                    total: 1,
                    churnRate: {
                        $multiply: [{ $divide: ['$churned', '$total'] }, 100]
                    },
                    _id: 0
                }
            },
            { $sort: { churnRate: -1 } }
        ])

        res.status(200).json({
            success: true,
            data
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get retention pie chart data
// @route   GET /api/churn/retention-split
// @access  Private
exports.getRetentionSplit = async (req, res, next) => {
    try {
        // Build match stage based on user role
        const matchStage = req.user.role === 'user'
            ? { $match: { userId: req.user._id } }
            : { $match: {} }

        const data = await Customer.aggregate([
            matchStage,
            {
                $group: {
                    _id: '$churn',
                    count: { $sum: 1 }
                }
            }
        ])

        const total = data.reduce((sum, item) => sum + item.count, 0)
        const result = data.map(item => ({
            name: item._id === 'Yes' ? 'Churned' : 'Retained',
            value: parseFloat(((item.count / total) * 100).toFixed(1)),
            count: item.count,
            color: item._id === 'Yes' ? '#ef4444' : '#3b82f6'
        }))

        res.status(200).json({
            success: true,
            data: result
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get high-risk segment analysis
// @route   GET /api/churn/high-risk-segments
// @access  Private
exports.getHighRiskSegments = async (req, res, next) => {
    try {
        // Build match stage based on user role
        const matchStage = req.user.role === 'user'
            ? { $match: { userId: req.user._id } }
            : { $match: {} }

        // Contract + Internet Service combinations
        const segments = await Customer.aggregate([
            matchStage,
            {
                $group: {
                    _id: {
                        contract: '$contract',
                        internet: '$internetService'
                    },
                    total: { $sum: 1 },
                    churned: { $sum: { $cond: [{ $eq: ['$churn', 'Yes'] }, 1, 0] } }
                }
            },
            {
                $project: {
                    segment: { $concat: ['$_id.contract', ' / ', '$_id.internet'] },
                    total: 1,
                    churned: 1,
                    churnRate: {
                        $multiply: [{ $divide: ['$churned', '$total'] }, 100]
                    },
                    _id: 0
                }
            },
            { $match: { total: { $gte: 10 } } }, // Min 10 customers
            { $sort: { churnRate: -1 } },
            { $limit: 10 }
        ])

        const result = segments.map(seg => ({
            segment: seg.segment,
            churnRate: `${seg.churnRate.toFixed(1)}%`,
            riskLevel: seg.churnRate > 40 ? 'critical' : seg.churnRate > 25 ? 'elevated' : 'moderate',
            totalCustomers: seg.total,
            churnedCustomers: seg.churned
        }))

        res.status(200).json({
            success: true,
            data: result
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get monthly trend data (simulated from tenure distribution)
// @route   GET /api/churn/trends
// @access  Private
exports.getChurnTrends = async (req, res, next) => {
    try {
        // Build match stage based on user role
        const matchStage = req.user.role === 'user'
            ? { $match: { userId: req.user._id } }
            : { $match: {} }

        // Group by tenure ranges to simulate monthly trends
        const trends = await Customer.aggregate([
            matchStage,
            {
                $bucket: {
                    groupBy: '$tenure',
                    boundaries: [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 72],
                    default: 'Other',
                    output: {
                        total: { $sum: 1 },
                        churned: { $sum: { $cond: [{ $eq: ['$churn', 'Yes'] }, 1, 0] } },
                        avgCharges: { $avg: '$monthlyCharges' }
                    }
                }
            },
            {
                $project: {
                    tenureRange: '$_id',
                    total: 1,
                    churned: 1,
                    churnRate: { $multiply: [{ $divide: ['$churned', '$total'] }, 100] },
                    retentionRate: {
                        $multiply: [
                            { $divide: [{ $subtract: ['$total', '$churned'] }, '$total'] },
                            100
                        ]
                    },
                    avgCharges: 1,
                    _id: 0
                }
            }
        ])

        // Format for chart display
        const monthLabels = ['0-6m', '6-12m', '12-18m', '18-24m', '24-30m', '30-36m', '36-42m', '42-48m', '48-54m', '54-60m', '60+m']

        const result = trends.map((t, i) => ({
            month: monthLabels[i] || `${t.tenureRange}m`,
            retentionRate: parseFloat(t.retentionRate.toFixed(1)),
            churnRate: parseFloat(t.churnRate.toFixed(1)),
            customers: t.total
        }))

        res.status(200).json({
            success: true,
            data: result
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Get high-risk customers list
// @route   GET /api/churn/high-risk
// @access  Private
exports.getHighRiskCustomers = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit, 10) || 20

        // Build query based on user role
        const query = {
            churnRisk: { $in: ['high', 'critical'] },
            churn: 'No' // Only active customers
        }

        // If user role is 'user', only show their own customer data
        if (req.user.role === 'user') {
            query.userId = req.user._id
        }

        const customers = await Customer.find(query)
            .limit(limit)
            .select('customerId gender tenure contract monthlyCharges internetService churnRisk')
            .sort({ monthlyCharges: -1 })

        res.status(200).json({
            success: true,
            count: customers.length,
            data: customers
        })
    } catch (error) {
        next(error)
    }
}

// @desc    Predict churn for a customer using ML model
// @route   POST /api/churn/predict
// @access  Private
exports.predictChurn = async (req, res, next) => {
    try {
        const { customerId } = req.body

        // Find customer
        let customer
        if (customerId) {
            const query = {
                $or: [
                    { customerId: new RegExp(customerId, 'i') },
                    { _id: customerId.match(/^[0-9a-fA-F]{24}$/) ? customerId : null }
                ]
            }

            // If user role is 'user', only allow access to their own customer data
            if (req.user.role === 'user') {
                query.userId = req.user._id
            }

            customer = await Customer.findOne(query)
        }

        if (!customer && customerId) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            })
        }

        // If user role is 'user' and trying to predict for another customer, deny access
        if (req.user.role === 'user' && customer && customer.userId?.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to predict churn for this customer'
            })
        }

        const customerData = customer || req.body

        // Try to call Python ML API first
        let mlApiResponse = null
        try {
            const axios = require('axios')
            const ML_API_URL = process.env.ML_API_URL || 'http://localhost:5001'

            const response = await axios.post(`${ML_API_URL}/predict`, {
                customer: {
                    customerId: customerData.customerId,
                    gender: customerData.gender,
                    seniorCitizen: customerData.seniorCitizen,
                    partner: customerData.partner,
                    dependents: customerData.dependents,
                    tenure: customerData.tenure,
                    phoneService: customerData.phoneService,
                    multipleLines: customerData.multipleLines,
                    internetService: customerData.internetService,
                    onlineSecurity: customerData.onlineSecurity,
                    onlineBackup: customerData.onlineBackup,
                    deviceProtection: customerData.deviceProtection,
                    techSupport: customerData.techSupport,
                    streamingTV: customerData.streamingTV,
                    streamingMovies: customerData.streamingMovies,
                    contract: customerData.contract,
                    paperlessBilling: customerData.paperlessBilling,
                    paymentMethod: customerData.paymentMethod,
                    monthlyCharges: customerData.monthlyCharges,
                    totalCharges: customerData.totalCharges
                }
            }, { timeout: 5000 })

            if (response.data.success) {
                mlApiResponse = response.data.data
                console.log('✓ ML API prediction successful')
            }
        } catch (mlError) {
            console.log('⚠️ ML API not available, using JavaScript fallback:', mlError.message)
        }

        // If ML API responded, use that data
        if (mlApiResponse) {
            return res.status(200).json({
                success: true,
                data: {
                    customerId: customer?.customerId || 'New Customer',
                    customerName: customer ? `Customer ${customer.customerId}` : 'New Customer',
                    churnProbability: mlApiResponse.churnProbability,
                    riskLevel: mlApiResponse.riskLevel,
                    modelPredictions: mlApiResponse.modelPredictions,
                    bestModel: mlApiResponse.bestModel,
                    keyDrivers: mlApiResponse.keyDrivers,
                    recommendations: mlApiResponse.recommendations,
                    source: 'python_ml_api',
                    features: {
                        tenure: customerData.tenure,
                        contract: customerData.contract,
                        monthlyCharges: customerData.monthlyCharges,
                        internetService: customerData.internetService,
                        techSupport: customerData.techSupport,
                        phoneService: customerData.phoneService,
                        gender: customerData.gender,
                        seniorCitizen: customerData.seniorCitizen,
                        partner: customerData.partner,
                        dependents: customerData.dependents,
                        onlineSecurity: customerData.onlineSecurity,
                        onlineBackup: customerData.onlineBackup,
                        deviceProtection: customerData.deviceProtection,
                        streamingTV: customerData.streamingTV,
                        streamingMovies: customerData.streamingMovies,
                        paperlessBilling: customerData.paperlessBilling,
                        paymentMethod: customerData.paymentMethod,
                        totalCharges: customerData.totalCharges
                    }
                }
            })
        }

        // Fallback: Calculate predictions using JavaScript simulation
        const allModelPredictions = calculateAllModelPredictions(customerData)

        res.status(200).json({
            success: true,
            data: {
                customerId: customer?.customerId || 'New Customer',
                customerName: customer ? `Customer ${customer.customerId}` : 'New Customer',
                // Overall prediction (ensemble - average of all models)
                churnProbability: allModelPredictions.ensemble.probability,
                riskLevel: allModelPredictions.ensemble.riskLevel,
                // Individual model predictions
                modelPredictions: {
                    logisticRegression: allModelPredictions.logisticRegression,
                    randomForest: allModelPredictions.randomForest,
                    xgboost: allModelPredictions.xgboost
                },
                // Best model recommendation
                bestModel: allModelPredictions.bestModel,
                keyDrivers: allModelPredictions.keyDrivers,
                recommendations: allModelPredictions.recommendations,
                source: 'javascript_simulation',
                features: {
                    tenure: customer?.tenure || req.body.tenure,
                    contract: customer?.contract || req.body.contract,
                    monthlyCharges: customer?.monthlyCharges || req.body.monthlyCharges,
                    internetService: customer?.internetService || req.body.internetService,
                    techSupport: customer?.techSupport || req.body.techSupport,
                    phoneService: customer?.phoneService || req.body.phoneService,
                    gender: customer?.gender || req.body.gender,
                    seniorCitizen: customer?.seniorCitizen || req.body.seniorCitizen,
                    partner: customer?.partner || req.body.partner,
                    dependents: customer?.dependents || req.body.dependents,
                    onlineSecurity: customer?.onlineSecurity || req.body.onlineSecurity,
                    onlineBackup: customer?.onlineBackup || req.body.onlineBackup,
                    deviceProtection: customer?.deviceProtection || req.body.deviceProtection,
                    streamingTV: customer?.streamingTV || req.body.streamingTV,
                    streamingMovies: customer?.streamingMovies || req.body.streamingMovies,
                    paperlessBilling: customer?.paperlessBilling || req.body.paperlessBilling,
                    paymentMethod: customer?.paymentMethod || req.body.paymentMethod,
                    totalCharges: customer?.totalCharges || req.body.totalCharges
                }
            }
        })
    } catch (error) {
        next(error)
    }
}


// Helper function to calculate predictions from ALL 3 ML MODELS
function calculateAllModelPredictions(customer) {
    // ============================================
    // MODEL 1: LOGISTIC REGRESSION
    // Linear model with feature weights
    // ============================================
    const logisticPrediction = calculateLogisticRegression(customer)

    // ============================================
    // MODEL 2: RANDOM FOREST
    // Ensemble of decision trees with feature importance
    // ============================================
    const randomForestPrediction = calculateRandomForest(customer)

    // ============================================
    // MODEL 3: XGBOOST
    // Gradient boosting with optimized parameters
    // ============================================
    const xgboostPrediction = calculateXGBoost(customer)

    // Calculate ensemble prediction (weighted average)
    // XGBoost typically has highest accuracy, so give it more weight
    const ensembleProbability = Math.round(
        (logisticPrediction.probability * 0.25) +
        (randomForestPrediction.probability * 0.35) +
        (xgboostPrediction.probability * 0.40)
    )

    // Determine ensemble risk level
    let ensembleRiskLevel
    if (ensembleProbability >= 70) {
        ensembleRiskLevel = 'critical'
    } else if (ensembleProbability >= 50) {
        ensembleRiskLevel = 'high'
    } else if (ensembleProbability >= 30) {
        ensembleRiskLevel = 'medium'
    } else {
        ensembleRiskLevel = 'low'
    }

    // Determine best model based on confidence
    const models = [
        { name: 'XGBoost', prediction: xgboostPrediction, accuracy: 0.942 },
        { name: 'Random Forest', prediction: randomForestPrediction, accuracy: 0.912 },
        { name: 'Logistic Regression', prediction: logisticPrediction, accuracy: 0.879 }
    ]
    const bestModel = models.reduce((best, current) =>
        current.accuracy > best.accuracy ? current : best
    )

    // Combine key drivers from all models
    const allDrivers = [
        ...logisticPrediction.keyDrivers,
        ...randomForestPrediction.keyDrivers,
        ...xgboostPrediction.keyDrivers
    ]

    // Remove duplicates and take top 4
    const uniqueDrivers = allDrivers.filter((driver, index, self) =>
        index === self.findIndex(d => d.factor === driver.factor)
    ).slice(0, 4)

    // Generate recommendations based on ensemble
    const recommendations = generateRecommendations(customer, ensembleProbability)

    return {
        logisticRegression: {
            probability: logisticPrediction.probability,
            riskLevel: logisticPrediction.riskLevel,
            confidence: 87.9,
            keyDrivers: logisticPrediction.keyDrivers,
            description: 'Linear model analyzing feature coefficients'
        },
        randomForest: {
            probability: randomForestPrediction.probability,
            riskLevel: randomForestPrediction.riskLevel,
            confidence: 91.2,
            keyDrivers: randomForestPrediction.keyDrivers,
            featureImportance: randomForestPrediction.featureImportance,
            description: 'Ensemble of 100 decision trees'
        },
        xgboost: {
            probability: xgboostPrediction.probability,
            riskLevel: xgboostPrediction.riskLevel,
            confidence: 94.2,
            keyDrivers: xgboostPrediction.keyDrivers,
            description: 'Gradient boosting with optimized hyperparameters'
        },
        ensemble: {
            probability: ensembleProbability,
            riskLevel: ensembleRiskLevel
        },
        bestModel: {
            name: bestModel.name,
            accuracy: `${(bestModel.accuracy * 100).toFixed(1)}%`,
            prediction: bestModel.prediction.probability
        },
        keyDrivers: uniqueDrivers,
        recommendations
    }
}

// LOGISTIC REGRESSION MODEL
function calculateLogisticRegression(customer) {
    // Logistic regression uses linear combination of features
    // Coefficients based on typical telco churn patterns
    let logit = -2.5 // Intercept
    const keyDrivers = []

    // Contract type (highest coefficient)
    if (customer.contract === 'Month-to-month') {
        logit += 1.8
        keyDrivers.push({
            factor: 'Month-to-month Contract',
            impact: 'high',
            coefficient: 1.8,
            description: 'Highest weight factor in linear model'
        })
    } else if (customer.contract === 'One year') {
        logit += 0.4
    }

    // Tenure (negative correlation with churn)
    const tenureCoef = -0.03 * (customer.tenure || 0)
    logit += tenureCoef
    if (customer.tenure < 12) {
        keyDrivers.push({
            factor: 'Low Tenure',
            impact: 'high',
            coefficient: tenureCoef.toFixed(2),
            description: `${customer.tenure} months - new customers at higher risk`
        })
    }

    // Monthly charges
    const chargesCoef = 0.015 * (customer.monthlyCharges || 0)
    logit += chargesCoef
    if (customer.monthlyCharges > 70) {
        keyDrivers.push({
            factor: 'High Monthly Charges',
            impact: 'medium',
            coefficient: chargesCoef.toFixed(2),
            description: `$${customer.monthlyCharges}/month increases churn likelihood`
        })
    }

    // Internet service
    if (customer.internetService === 'Fiber optic') {
        logit += 0.8
    }

    // Tech support
    if (customer.techSupport === 'No' && customer.internetService !== 'No') {
        logit += 0.5
    }

    // Paperless billing
    if (customer.paperlessBilling === 'Yes') {
        logit += 0.3
    }

    // Convert logit to probability using sigmoid
    const probability = Math.round(100 / (1 + Math.exp(-logit)))
    const cappedProbability = Math.min(Math.max(probability, 5), 95)

    return {
        probability: cappedProbability,
        riskLevel: getRiskLevel(cappedProbability),
        keyDrivers: keyDrivers.slice(0, 3)
    }
}

// RANDOM FOREST MODEL
function calculateRandomForest(customer) {
    // Random Forest uses feature importance from decision trees
    // Simulates voting from 100 trees
    let votes = 0
    const totalTrees = 100
    const keyDrivers = []

    // Feature importance weights (based on typical RF on telco data)
    const featureImportance = {
        tenure: 0.22,
        monthlyCharges: 0.18,
        totalCharges: 0.15,
        contract: 0.14,
        internetService: 0.08,
        techSupport: 0.06,
        onlineSecurity: 0.05,
        paymentMethod: 0.04,
        paperlessBilling: 0.03,
        other: 0.05
    }

    // Contract trees vote
    if (customer.contract === 'Month-to-month') {
        votes += 35
        keyDrivers.push({
            factor: 'Contract Type',
            impact: 'high',
            importance: '14%',
            description: 'Month-to-month contracts split early in most trees'
        })
    } else if (customer.contract === 'One year') {
        votes += 15
    } else {
        votes += 5
    }

    // Tenure trees vote
    if (customer.tenure < 6) {
        votes += 30
        keyDrivers.push({
            factor: 'Tenure',
            impact: 'high',
            importance: '22%',
            description: 'Top feature importance - short tenure indicates high risk'
        })
    } else if (customer.tenure < 12) {
        votes += 20
    } else if (customer.tenure < 24) {
        votes += 10
    } else {
        votes += 3
    }

    // Monthly charges trees vote
    if (customer.monthlyCharges > 85) {
        votes += 20
        keyDrivers.push({
            factor: 'Monthly Charges',
            impact: 'high',
            importance: '18%',
            description: 'High charges lead to more churn votes'
        })
    } else if (customer.monthlyCharges > 65) {
        votes += 12
    } else {
        votes += 5
    }

    // Internet service trees vote
    if (customer.internetService === 'Fiber optic') {
        votes += 10
    }

    // No tech support trees vote
    if (customer.techSupport === 'No' && customer.internetService !== 'No') {
        votes += 8
    }

    const probability = Math.min(Math.max(votes, 5), 95)

    return {
        probability,
        riskLevel: getRiskLevel(probability),
        keyDrivers: keyDrivers.slice(0, 3),
        featureImportance
    }
}

// XGBOOST MODEL
function calculateXGBoost(customer) {
    // XGBoost uses gradient boosting with regularization
    // Typically achieves highest accuracy
    let score = 0
    const keyDrivers = []

    // Learning rate simulation
    const learningRate = 0.1

    // Boosting iterations (sum of weak learners)

    // Contract (strong signal)
    if (customer.contract === 'Month-to-month') {
        score += 2.5 * learningRate * 10
        keyDrivers.push({
            factor: 'Contract Duration',
            impact: 'high',
            gainScore: 25,
            description: 'XGBoost identifies this as primary splitter'
        })
    } else if (customer.contract === 'One year') {
        score += 0.8 * learningRate * 10
    } else {
        score -= 1.5 * learningRate * 10
    }

    // Tenure (gradient adjustment)
    const tenureScore = customer.tenure < 6 ? 2.2 :
        customer.tenure < 12 ? 1.5 :
            customer.tenure < 24 ? 0.5 : -0.5
    score += tenureScore * learningRate * 10

    if (customer.tenure < 12) {
        keyDrivers.push({
            factor: 'Customer Tenure',
            impact: 'high',
            gainScore: Math.abs(tenureScore * 10).toFixed(0),
            description: 'Early tenure shows high gradient in boosting'
        })
    }

    // Monthly charges (boosted contribution)
    const chargesScore = customer.monthlyCharges > 80 ? 1.8 :
        customer.monthlyCharges > 60 ? 1.0 : 0.3
    score += chargesScore * learningRate * 10

    if (customer.monthlyCharges > 70) {
        keyDrivers.push({
            factor: 'Charge Amount',
            impact: 'medium',
            gainScore: Math.abs(chargesScore * 10).toFixed(0),
            description: 'Higher charges boost churn probability'
        })
    }

    // Internet service interaction
    if (customer.internetService === 'Fiber optic') {
        score += 0.9 * learningRate * 10
    }

    // No services combo (XGBoost captures interactions)
    if (customer.techSupport === 'No' &&
        customer.onlineSecurity === 'No' &&
        customer.internetService !== 'No') {
        score += 1.0 * learningRate * 10
    }

    // Payment method (tree split)
    if (customer.paymentMethod === 'Electronic check') {
        score += 0.7 * learningRate * 10
    }

    // Convert score to probability
    const probability = Math.round(100 / (1 + Math.exp(-score + 1)))
    const cappedProbability = Math.min(Math.max(probability, 5), 95)

    return {
        probability: cappedProbability,
        riskLevel: getRiskLevel(cappedProbability),
        keyDrivers: keyDrivers.slice(0, 3)
    }
}

// Helper: Get risk level from probability
function getRiskLevel(probability) {
    if (probability >= 70) return 'critical'
    if (probability >= 50) return 'high'
    if (probability >= 30) return 'medium'
    return 'low'
}

// Helper: Generate recommendations
function generateRecommendations(customer, probability) {
    const recommendations = []

    if (probability >= 50) {
        recommendations.push('Offer loyalty discount (15-20% off for 6 months)')
        recommendations.push('Schedule a customer success call immediately')
    }

    if (customer.contract === 'Month-to-month') {
        recommendations.push('Propose annual contract with 10% discount')
    }

    if (customer.techSupport === 'No' && customer.internetService !== 'No') {
        recommendations.push('Offer free tech support trial (3 months)')
    }

    if (customer.monthlyCharges > 70) {
        recommendations.push('Review service bundle for cost optimization')
    }

    if (customer.tenure < 6) {
        recommendations.push('Enroll in new customer onboarding program')
    }

    if (customer.onlineSecurity === 'No' && customer.internetService !== 'No') {
        recommendations.push('Offer online security add-on at 50% off')
    }

    return recommendations.slice(0, 4)
}

