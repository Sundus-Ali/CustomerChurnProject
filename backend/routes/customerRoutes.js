const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/authMiddleware')
const {
    getCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerStats,
    getRiskDistribution,
    exportCustomers
} = require('../controllers/customerController')

// All routes require authentication
router.use(protect)

// Stats routes (must be before /:id)
router.get('/stats', getCustomerStats)
router.get('/risk-distribution', getRiskDistribution)
router.get('/export', exportCustomers)

// CRUD routes
router.route('/')
    .get(getCustomers)
    .post(authorize('admin'), createCustomer)

router.route('/:id')
    .get(getCustomer)
    .put(authorize('admin'), updateCustomer)
    .delete(authorize('admin'), deleteCustomer)

module.exports = router
