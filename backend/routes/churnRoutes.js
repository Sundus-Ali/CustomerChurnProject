const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/authMiddleware')
const {
    getAnalytics,
    getChurnByContract,
    getChurnByInternet,
    getRetentionSplit,
    getHighRiskSegments,
    getChurnTrends,
    getHighRiskCustomers,
    predictChurn
} = require('../controllers/churnController')

// All routes require authentication
router.use(protect)

// Analytics routes
router.get('/analytics', getAnalytics)
router.get('/by-contract', getChurnByContract)
router.get('/by-internet', getChurnByInternet)
router.get('/retention-split', getRetentionSplit)
router.get('/high-risk-segments', getHighRiskSegments)
router.get('/trends', getChurnTrends)
router.get('/high-risk', getHighRiskCustomers)

// Prediction route
router.post('/predict', predictChurn)

module.exports = router
