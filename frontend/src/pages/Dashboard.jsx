import { useState, useEffect } from 'react'
import { Users, UserMinus, UserCheck, Percent, Download, Calendar, TrendingUp, Shield, DollarSign } from 'lucide-react'
import KPIWidget from '../components/KPIWidget'
import { WeeklyTrendChart } from '../components/ChurnCharts'
import { getAnalytics, getHighRiskCustomers } from '../services/churnService'
import { useAuth } from '../context/AuthContext'

const Dashboard = () => {
    const { isUser } = useAuth()
    const [stats, setStats] = useState(null)
    const [highRiskCustomers, setHighRiskCustomers] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [exporting, setExporting] = useState(false)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            const [analyticsRes, highRiskRes] = await Promise.all([
                getAnalytics(),
                getHighRiskCustomers(10)
            ])

            if (analyticsRes.success) {
                setStats(analyticsRes.data)
            }

            if (highRiskRes.success) {
                setHighRiskCustomers(highRiskRes.data)
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error)
            // Use fallback data if API fails
            setStats({
                totalCustomers: 0,
                churnedCustomers: 0,
                activeCustomers: 0,
                churnRate: 0,
                avgMonthlyCharges: 0,
                avgTenure: 0
            })
        } finally {
            setLoading(false)
        }
    }

    // Filter customers based on search
    const filteredCustomers = highRiskCustomers.filter(customer => {
        if (!searchQuery) return true
        const query = searchQuery.toLowerCase()
        return (
            customer.customerId?.toLowerCase().includes(query) ||
            customer.contract?.toLowerCase().includes(query) ||
            customer.internetService?.toLowerCase().includes(query) ||
            customer.churnRisk?.toLowerCase().includes(query)
        )
    })

    // Export report function
    const handleExportReport = async () => {
        setExporting(true)

        try {
            // Create CSV content
            const headers = ['Customer ID', 'Gender', 'Tenure', 'Contract', 'Monthly Charges', 'Internet Service', 'Risk Level']
            const rows = highRiskCustomers.map(c => [
                c.customerId, c.gender, c.tenure, c.contract, c.monthlyCharges, c.internetService, c.churnRisk
            ])
            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.join(','))
            ].join('\n')

            // Download file
            const blob = new Blob([csvContent], { type: 'text/csv' })
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.csv`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            window.URL.revokeObjectURL(url)
        } catch (error) {
            console.error('Error exporting report:', error)
        }

        setTimeout(() => setExporting(false), 1000)
    }

    const getRiskClass = (risk) => {
        const classes = {
            'low': 'text-green-600',
            'medium': 'text-yellow-600',
            'high': 'text-orange-600',
            'critical': 'text-red-600'
        }
        return classes[risk] || 'text-gray-600'
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
            </div>
        )
    }

    return (
        <div className="page-container space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {isUser() ? 'My Dashboard' : 'Dashboard Overview'}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {isUser() 
                            ? 'Your personal customer insights and churn prediction'
                            : 'Real-time customer retention metrics from your dataset.'
                        }
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="btn-secondary">
                        <Calendar className="w-4 h-4" />
                        All Time
                    </button>
                    <button
                        onClick={handleExportReport}
                        disabled={exporting}
                        className="btn-primary disabled:opacity-50"
                    >
                        {exporting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Exporting...
                            </>
                        ) : (
                            <>
                                <Download className="w-4 h-4" />
                                Export Report
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <KPIWidget
                    title="Total Customers"
                    value={stats?.totalCustomers?.toLocaleString() || '0'}
                    change="From Dataset 4"
                    changeType="positive"
                    icon={Users}
                    iconBgColor="bg-blue-100"
                    iconColor="text-blue-600"
                />
                <KPIWidget
                    title="Churned Customers"
                    value={stats?.churnedCustomers?.toLocaleString() || '0'}
                    change={`${stats?.churnRate || 0}% churn rate`}
                    changeType="negative"
                    icon={UserMinus}
                    iconBgColor="bg-red-100"
                    iconColor="text-red-600"
                />
                <KPIWidget
                    title="Active Customers"
                    value={stats?.activeCustomers?.toLocaleString() || '0'}
                    change={`${stats?.retentionRate || 0}% retention`}
                    changeType="positive"
                    icon={UserCheck}
                    iconBgColor="bg-green-100"
                    iconColor="text-green-600"
                />
                <KPIWidget
                    title="Avg Monthly Charges"
                    value={`$${(stats?.avgMonthlyCharges || 0).toFixed(2)}`}
                    change={`Avg tenure: ${(stats?.avgTenure || 0).toFixed(0)} months`}
                    changeType="positive"
                    icon={DollarSign}
                    iconBgColor="bg-orange-100"
                    iconColor="text-orange-600"
                />
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* High Risk Customers Table */}
                <div className="lg:col-span-2 card">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-lg font-semibold text-gray-900">
                            {isUser() ? 'My Churn Risk Status' : 'High Risk Customers'}
                        </h2>
                        {!isUser() && (
                            <a href="/customers" className="text-primary-600 text-sm font-medium hover:text-primary-700">
                                View All Customers
                            </a>
                        )}
                    </div>

                    {/* Search Box */}
                    <div className="mb-4">
                        <input
                            type="text"
                            placeholder="Search by ID, contract, internet service, or risk level..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Customer ID</th>
                                    <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Contract</th>
                                    <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Monthly $</th>
                                    <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Tenure</th>
                                    <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Risk Level</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredCustomers.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="py-8 text-center text-gray-500">
                                            {searchQuery ? `No customers found matching "${searchQuery}"` : 'No high-risk customers found'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCustomers.map((customer, idx) => (
                                        <tr key={customer._id || idx} className="hover:bg-gray-50">
                                            <td className="py-4 font-medium text-gray-900">{customer.customerId}</td>
                                            <td className="py-4 text-gray-600">{customer.contract}</td>
                                            <td className="py-4 text-gray-600">${customer.monthlyCharges?.toFixed(2)}</td>
                                            <td className="py-4 text-gray-600">{customer.tenure} mo</td>
                                            <td className={`py-4 font-medium capitalize ${getRiskClass(customer.churnRisk)}`}>
                                                {customer.churnRisk}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    {/* Quick Insights */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Insights</h3>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <TrendingUp className="w-4 h-4 text-blue-600" />
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">Data Loaded</p>
                                    <p className="text-sm text-gray-500">{stats?.totalCustomers || 0} customers from Dataset 4</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Shield className="w-4 h-4 text-red-600" />
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">High Risk Alert</p>
                                    <p className="text-sm text-gray-500">{highRiskCustomers.length} customers need attention</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Churn Summary */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Churn Summary</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">Retention Rate</span>
                                    <span className="text-green-600 font-medium">{stats?.retentionRate || 0}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill bg-green-500" style={{ width: `${stats?.retentionRate || 0}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">Churn Rate</span>
                                    <span className="text-red-600 font-medium">{stats?.churnRate || 0}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill bg-red-500" style={{ width: `${stats?.churnRate || 0}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">MRR at Risk</span>
                                    <span className="text-orange-600 font-medium">${(stats?.mrrLoss || 0).toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Trend Chart */}
            <WeeklyTrendChart />
        </div>
    )
}

export default Dashboard
