import api from './api'

// Get all customers with filters
export const getCustomers = async (params = {}) => {
    const queryParams = new URLSearchParams()

    if (params.page) queryParams.append('page', params.page)
    if (params.limit) queryParams.append('limit', params.limit)
    if (params.search) queryParams.append('search', params.search)
    if (params.risk) queryParams.append('risk', params.risk)
    if (params.status) queryParams.append('status', params.status)
    if (params.contract) queryParams.append('contract', params.contract)

    const response = await api.get(`/customers?${queryParams.toString()}`)
    return response.data
}

// Get single customer
export const getCustomer = async (id) => {
    const response = await api.get(`/customers/${id}`)
    return response.data
}

// Create customer
export const createCustomer = async (customerData) => {
    const response = await api.post('/customers', customerData)
    return response.data
}

// Update customer
export const updateCustomer = async (id, customerData) => {
    const response = await api.put(`/customers/${id}`, customerData)
    return response.data
}

// Delete customer
export const deleteCustomer = async (id) => {
    const response = await api.delete(`/customers/${id}`)
    return response.data
}

// Get customer statistics
export const getCustomerStats = async () => {
    const response = await api.get('/customers/stats')
    return response.data
}

// Get risk distribution
export const getRiskDistribution = async () => {
    const response = await api.get('/customers/risk-distribution')
    return response.data
}

// Export customers to Excel/CSV
export const exportCustomersToExcel = async (filters = {}) => {
    const queryParams = new URLSearchParams()
    if (filters.risk) queryParams.append('risk', filters.risk)
    if (filters.status) queryParams.append('status', filters.status)
    if (filters.contract) queryParams.append('contract', filters.contract)

    const response = await api.get(`/customers/export?${queryParams.toString()}`)

    if (response.data.success) {
        // Convert JSON to CSV
        const data = response.data.data
        if (data.length === 0) {
            throw new Error('No data to export')
        }

        // Get headers
        const headers = Object.keys(data[0])

        // Create CSV content
        const csvContent = [
            headers.join(','), // Header row
            ...data.map(row =>
                headers.map(header => {
                    const value = row[header]
                    // Escape values that contain commas or quotes
                    if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                        return `"${value.replace(/"/g, '""')}"`
                    }
                    return value ?? ''
                }).join(',')
            )
        ].join('\n')

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)

        link.setAttribute('href', url)
        link.setAttribute('download', `customer_report_${new Date().toISOString().split('T')[0]}.csv`)
        link.style.visibility = 'hidden'

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        return { success: true, count: data.length }
    }

    return response.data
}

export default {
    getCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerStats,
    getRiskDistribution,
    exportCustomersToExcel
}

