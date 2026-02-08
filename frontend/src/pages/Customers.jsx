import { useState, useEffect } from 'react'
import { UserPlus, Trash2, Edit2, Download } from 'lucide-react'
import CustomerTable from '../components/CustomerTable'
import { useAuth } from '../context/AuthContext'
import { getCustomers, createCustomer, updateCustomer, deleteCustomer, exportCustomersToExcel } from '../services/customerService'

const Customers = () => {
    const { isAdmin, canEdit, canDelete, isUser } = useAuth()
    const [customers, setCustomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
    const [showModal, setShowModal] = useState(false)
    const [editingCustomer, setEditingCustomer] = useState(null)
    const [formData, setFormData] = useState({})
    const [saving, setSaving] = useState(false)
    const [exporting, setExporting] = useState(false)

    useEffect(() => {
        fetchCustomers()
    }, [])

    const fetchCustomers = async (page = 1, filters = {}) => {
        try {
            setLoading(true)
            const response = await getCustomers({ page, limit: 25, ...filters })

            if (response.success) {
                setCustomers(response.data)
                setPagination({
                    page: response.page,
                    pages: response.pages,
                    total: response.total
                })
            }
        } catch (error) {
            console.error('Error fetching customers:', error)
            setCustomers([])
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = (customer) => {
        setEditingCustomer(customer)
        setFormData({
            customerId: customer.customerId,
            gender: customer.gender,
            tenure: customer.tenure,
            contract: customer.contract,
            monthlyCharges: customer.monthlyCharges,
            totalCharges: customer.totalCharges,
            internetService: customer.internetService,
            phoneService: customer.phoneService,
            techSupport: customer.techSupport,
            onlineSecurity: customer.onlineSecurity,
            paperlessBilling: customer.paperlessBilling,
            paymentMethod: customer.paymentMethod
        })
        setShowModal(true)
    }

    const handleDelete = async (customer) => {
        if (window.confirm(`Are you sure you want to delete customer ${customer.customerId}?`)) {
            try {
                await deleteCustomer(customer._id)
                fetchCustomers(pagination.page)
            } catch (error) {
                console.error('Error deleting customer:', error)
                alert('Failed to delete customer')
            }
        }
    }

    const handleAddCustomer = () => {
        setEditingCustomer(null)
        setFormData({
            customerId: `CUST-${Date.now()}`,
            gender: 'Male',
            tenure: 0,
            contract: 'Month-to-month',
            monthlyCharges: 0,
            totalCharges: 0,
            internetService: 'No',
            phoneService: 'No',
            techSupport: 'No',
            onlineSecurity: 'No',
            paperlessBilling: 'No',
            paymentMethod: 'Electronic check'
        })
        setShowModal(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)

        try {
            if (editingCustomer) {
                await updateCustomer(editingCustomer._id, formData)
            } else {
                await createCustomer(formData)
            }
            setShowModal(false)
            fetchCustomers(pagination.page)
        } catch (error) {
            console.error('Error saving customer:', error)
            alert('Failed to save customer')
        } finally {
            setSaving(false)
        }
    }

    const handleSearch = (query) => {
        fetchCustomers(1, { search: query })
    }

    const handleFilterChange = (filters) => {
        fetchCustomers(1, filters)
    }

    const handlePageChange = (page) => {
        fetchCustomers(page)
    }

    const handleExport = async () => {
        setExporting(true)
        try {
            const result = await exportCustomersToExcel()
            if (result.success) {
                alert(`Successfully exported ${result.count} customers to CSV file!`)
            }
        } catch (error) {
            console.error('Error exporting customers:', error)
            alert(error.message || 'Failed to export customers')
        } finally {
            setExporting(false)
        }
    }

    return (
        <div className="page-container space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {isUser() ? 'My Customer Profile' : 'Customer Database'}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {isUser()
                            ? 'View your personal customer information and churn prediction'
                            : `${pagination.total} customers in Telco Customer Database`
                        }
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleExport}
                        className="btn-secondary"
                        disabled={exporting || loading}
                    >
                        {exporting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
                                Exporting...
                            </>
                        ) : (
                            <>
                                <Download className="w-4 h-4" />
                                Export to Excel
                            </>
                        )}
                    </button>
                    {isAdmin() && (
                        <button onClick={handleAddCustomer} className="btn-primary">
                            <UserPlus className="w-4 h-4" />
                            Add Customer
                        </button>
                    )}
                </div>
            </div>

            {/* Customer Table */}
            <CustomerTable
                customers={customers}
                loading={loading}
                pagination={pagination}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onSearch={handleSearch}
                onFilterChange={handleFilterChange}
                onPageChange={handlePageChange}
            />

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-xl font-semibold">
                                {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
                            </h2>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label">Customer ID</label>
                                        <input
                                            type="text"
                                            className="input"
                                            value={formData.customerId || ''}
                                            onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                                            disabled={editingCustomer}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">Gender</label>
                                        <select
                                            className="input"
                                            value={formData.gender || 'Male'}
                                            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                        >
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label">Tenure (months)</label>
                                        <input
                                            type="number"
                                            className="input"
                                            value={formData.tenure || 0}
                                            onChange={(e) => setFormData({ ...formData, tenure: parseInt(e.target.value) })}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">Contract Type</label>
                                        <select
                                            className="input"
                                            value={formData.contract || 'Month-to-month'}
                                            onChange={(e) => setFormData({ ...formData, contract: e.target.value })}
                                        >
                                            <option value="Month-to-month">Month-to-month</option>
                                            <option value="One year">One year</option>
                                            <option value="Two year">Two year</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label">Internet Service</label>
                                        <select
                                            className="input"
                                            value={formData.internetService || 'No'}
                                            onChange={(e) => setFormData({ ...formData, internetService: e.target.value })}
                                        >
                                            <option value="Fiber optic">Fiber optic</option>
                                            <option value="DSL">DSL</option>
                                            <option value="No">No</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Phone Service</label>
                                        <select
                                            className="input"
                                            value={formData.phoneService || 'No'}
                                            onChange={(e) => setFormData({ ...formData, phoneService: e.target.value })}
                                        >
                                            <option value="Yes">Yes</option>
                                            <option value="No">No</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label">Monthly Charges ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="input"
                                            value={formData.monthlyCharges || 0}
                                            onChange={(e) => setFormData({ ...formData, monthlyCharges: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">Total Charges ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="input"
                                            value={formData.totalCharges || 0}
                                            onChange={(e) => setFormData({ ...formData, totalCharges: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label">Tech Support</label>
                                        <select
                                            className="input"
                                            value={formData.techSupport || 'No'}
                                            onChange={(e) => setFormData({ ...formData, techSupport: e.target.value })}
                                        >
                                            <option value="Yes">Yes</option>
                                            <option value="No">No</option>
                                            <option value="No internet service">No internet service</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Payment Method</label>
                                        <select
                                            className="input"
                                            value={formData.paymentMethod || 'Electronic check'}
                                            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                                        >
                                            <option value="Electronic check">Electronic check</option>
                                            <option value="Mailed check">Mailed check</option>
                                            <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                                            <option value="Credit card (automatic)">Credit card (automatic)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary" disabled={saving}>
                                    {saving ? 'Saving...' : editingCustomer ? 'Save Changes' : 'Add Customer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Customers
