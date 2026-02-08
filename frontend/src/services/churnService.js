import api from './api'

// Get dashboard analytics
export const getAnalytics = async () => {
    const response = await api.get('/churn/analytics')
    return response.data
}

// Get churn by contract type (for bar chart)
export const getChurnByContract = async () => {
    const response = await api.get('/churn/by-contract')
    return response.data
}

// Get churn by internet service
export const getChurnByInternet = async () => {
    const response = await api.get('/churn/by-internet')
    return response.data
}

// Get retention split (for pie chart)
export const getRetentionSplit = async () => {
    const response = await api.get('/churn/retention-split')
    return response.data
}

// Get high risk segments
export const getHighRiskSegments = async () => {
    const response = await api.get('/churn/high-risk-segments')
    return response.data
}

// Get churn trends
export const getChurnTrends = async () => {
    const response = await api.get('/churn/trends')
    return response.data
}

// Get high risk customers
export const getHighRiskCustomers = async (limit = 20) => {
    const response = await api.get(`/churn/high-risk?limit=${limit}`)
    return response.data
}

// Predict churn for a customer
export const predictChurn = async (customerId) => {
    const response = await api.post('/churn/predict', { customerId })
    return response.data
}

// Export default object
export default {
    getAnalytics,
    getChurnByContract,
    getChurnByInternet,
    getRetentionSplit,
    getHighRiskSegments,
    getChurnTrends,
    getHighRiskCustomers,
    predictChurn
}
