import { useState } from 'react'
import { Search, ChevronLeft, ChevronRight, Edit2, Trash2, Filter, Eye } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const CustomerTable = ({
    customers = [],
    loading,
    pagination = { page: 1, pages: 1, total: 0 },
    onEdit,
    onDelete,
    onSearch,
    onFilterChange,
    onPageChange
}) => {
    const { isAdmin } = useAuth()
    const [searchQuery, setSearchQuery] = useState('')
    const [filters, setFilters] = useState({
        risk: 'all',
        status: 'all',
        contract: 'all'
    })
    const [showFilters, setShowFilters] = useState(false)

    const handleSearchChange = (e) => {
        const value = e.target.value
        setSearchQuery(value)
        onSearch?.(value)
    }

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value }
        setFilters(newFilters)
        onFilterChange?.(newFilters)
    }

    const getRiskBadge = (risk) => {
        const styles = {
            low: 'bg-green-100 text-green-700',
            medium: 'bg-yellow-100 text-yellow-700',
            high: 'bg-orange-100 text-orange-700',
            critical: 'bg-red-100 text-red-700'
        }
        return styles[risk] || 'bg-gray-100 text-gray-700'
    }

    const getStatusBadge = (status) => {
        const styles = {
            active: 'bg-green-100 text-green-700',
            churned: 'bg-red-100 text-red-700',
            'at-risk': 'bg-orange-100 text-orange-700'
        }
        return styles[status] || 'bg-gray-100 text-gray-700'
    }

    return (
        <div className="card">
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={handleSearchChange}
                        placeholder="Search by customer ID, contract, or service..."
                        className="input pl-12 w-full max-w-md"
                    />
                </div>
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="btn-secondary"
                >
                    <Filter className="w-4 h-4" />
                    Filters
                </button>
            </div>

            {/* Filter Options */}
            {showFilters && (
                <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                    <div>
                        <label className="label">Risk Level</label>
                        <select
                            className="input"
                            value={filters.risk}
                            onChange={(e) => handleFilterChange('risk', e.target.value)}
                        >
                            <option value="all">All Risks</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                    </div>
                    <div>
                        <label className="label">Status</label>
                        <select
                            className="input"
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="churned">Churned</option>
                        </select>
                    </div>
                    <div>
                        <label className="label">Contract</label>
                        <select
                            className="input"
                            value={filters.contract}
                            onChange={(e) => handleFilterChange('contract', e.target.value)}
                        >
                            <option value="all">All Contracts</option>
                            <option value="Month-to-month">Month-to-month</option>
                            <option value="One year">One year</option>
                            <option value="Two year">Two year</option>
                        </select>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent"></div>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Customer ID</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Gender</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Tenure</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Contract</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Monthly $</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Internet</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Risk</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {customers.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-gray-500">
                                        No customers found. Import Dataset 4 to populate the database.
                                    </td>
                                </tr>
                            ) : (
                                customers.map((customer) => (
                                    <tr key={customer._id} className="hover:bg-gray-50">
                                        <td className="py-4 font-medium text-gray-900">{customer.customerId}</td>
                                        <td className="py-4 text-gray-600">{customer.gender}</td>
                                        <td className="py-4 text-gray-600">{customer.tenure} mo</td>
                                        <td className="py-4 text-gray-600">{customer.contract}</td>
                                        <td className="py-4 text-gray-600">${customer.monthlyCharges?.toFixed(2)}</td>
                                        <td className="py-4 text-gray-600">{customer.internetService}</td>
                                        <td className="py-4">
                                            <span className={`badge ${getRiskBadge(customer.churnRisk)}`}>
                                                {customer.churnRisk?.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="py-4">
                                            <span className={`badge ${getStatusBadge(customer.churnStatus)}`}>
                                                {customer.churnStatus?.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="py-4">
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => window.location.href = `/predictions?customer=${customer.customerId}`}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Predict churn"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                {isAdmin?.() && (
                                                    <>
                                                        <button
                                                            onClick={() => onEdit?.(customer)}
                                                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                            title="Edit"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => onDelete?.(customer)}
                                                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            {!loading && customers.length > 0 && (
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-100">
                    <p className="text-sm text-gray-500">
                        Showing page {pagination.page} of {pagination.pages} ({pagination.total} total customers)
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onPageChange?.(pagination.page - 1)}
                            disabled={pagination.page <= 1}
                            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                            const pageNum = i + 1
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => onPageChange?.(pageNum)}
                                    className={`w-10 h-10 rounded-lg font-medium ${pagination.page === pageNum
                                            ? 'bg-primary-600 text-white'
                                            : 'border border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    {pageNum}
                                </button>
                            )
                        })}

                        <button
                            onClick={() => onPageChange?.(pagination.page + 1)}
                            disabled={pagination.page >= pagination.pages}
                            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CustomerTable
