import { useState, useEffect } from 'react'
import { Users, Percent, DollarSign, CheckCircle, Eye, Download, Search } from 'lucide-react'
import KPIWidget from '../components/KPIWidget'
import { ChurnByContractChart, RetentionPieChart, MonthlyTrendsChart } from '../components/ChurnCharts'
import { getAnalytics, getChurnByContract, getRetentionSplit, getChurnTrends, getHighRiskSegments } from '../services/churnService'
import { useAuth } from '../context/AuthContext'

const Analytics = () => {
    const { isUser } = useAuth()
    const [stats, setStats] = useState(null)
    const [contractData, setContractData] = useState([])
    const [retentionData, setRetentionData] = useState([])
    const [trendsData, setTrendsData] = useState([])
    const [segments, setSegments] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [exporting, setExporting] = useState(false)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            const [analyticsRes, contractRes, retentionRes, trendsRes, segmentsRes] = await Promise.all([
                getAnalytics(),
                getChurnByContract(),
                getRetentionSplit(),
                getChurnTrends(),
                getHighRiskSegments()
            ])

            if (analyticsRes.success) setStats(analyticsRes.data)
            if (contractRes.success) setContractData(contractRes.data)
            if (retentionRes.success) setRetentionData(retentionRes.data)
            if (trendsRes.success) setTrendsData(trendsRes.data)
            if (segmentsRes.success) setSegments(segmentsRes.data)
        } catch (error) {
            console.error('Error fetching analytics:', error)
        } finally {
            setLoading(false)
        }
    }

    // Filter segments based on search
    const filteredSegments = segments.filter(segment => {
        if (!searchQuery) return true
        const query = searchQuery.toLowerCase()
        return (
            segment.segment?.toLowerCase().includes(query) ||
            segment.churnRate?.toLowerCase().includes(query) ||
            segment.riskLevel?.toLowerCase().includes(query)
        )
    })

    // Export report
    const handleExportReport = async () => {
        setExporting(true)

        try {
            const headers = ['Segment', 'Churn Rate', 'Risk Level', 'Total Customers', 'Churned']
            const rows = segments.map(s => [
                s.segment, s.churnRate, s.riskLevel, s.totalCustomers, s.churnedCustomers
            ])

            const csvContent = [
                `Analytics Report - ${new Date().toLocaleDateString()}`,
                '',
                'KPI Summary',
                `Total Customers,${stats?.totalCustomers || 0}`,
                `Churn Rate,${stats?.churnRate || 0}%`,
                `Retention Rate,${stats?.retentionRate || 0}%`,
                `MRR Loss,$${stats?.mrrLoss || 0}`,
                '',
                headers.join(','),
                ...rows.map(row => row.join(','))
            ].join('\n')

            const blob = new Blob([csvContent], { type: 'text/csv' })
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            window.URL.revokeObjectURL(url)
        } catch (error) {
            console.error('Error exporting:', error)
        }

        setTimeout(() => setExporting(false), 1000)
    }

    const getRiskBadge = (level) => {
        const styles = {
            critical: 'bg-red-100 text-red-700',
            elevated: 'bg-yellow-100 text-yellow-700',
            moderate: 'bg-orange-100 text-orange-700',
        }
        return styles[level] || 'bg-gray-100 text-gray-700'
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
                        {isUser() ? 'My Analytics' : 'Churn Analytics Overview'}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {isUser() 
                            ? 'Your personal analytics and satisfaction trends'
                            : 'Analysis based on your uploaded Dataset 4.'
                        }
                    </p>
                </div>
                <div className="flex items-center gap-3">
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
                    value={(stats?.totalCustomers || 0).toLocaleString()}
                    change="From MongoDB"
                    changeType="positive"
                    icon={Users}
                    iconBgColor="bg-blue-100"
                    iconColor="text-blue-600"
                />
                <KPIWidget
                    title="Churn Rate"
                    value={`${stats?.churnRate || 0}%`}
                    change={`${stats?.churnedCustomers || 0} churned`}
                    changeType="negative"
                    icon={Percent}
                    iconBgColor="bg-red-100"
                    iconColor="text-red-600"
                />
                <KPIWidget
                    title="MRR at Risk"
                    value={`$${(stats?.mrrLoss || 0).toLocaleString()}`}
                    change="Monthly revenue impact"
                    changeType="negative"
                    icon={DollarSign}
                    iconBgColor="bg-orange-100"
                    iconColor="text-orange-600"
                />
                <KPIWidget
                    title="Retention Rate"
                    value={`${stats?.retentionRate || 0}%`}
                    change={`${stats?.activeCustomers || 0} active`}
                    changeType="positive"
                    icon={CheckCircle}
                    iconBgColor="bg-green-100"
                    iconColor="text-green-600"
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <ChurnByContractChart data={contractData} />
                </div>
                <div>
                    <RetentionPieChart data={retentionData} />
                </div>
            </div>

            {/* Trends Chart */}
            <MonthlyTrendsChart data={trendsData.map(t => ({
                month: t.month,
                retentionRate: t.retentionRate,
                churnRate: t.churnRate
            }))} />

            {/* High Risk Segments Table */}
            {!isUser() && (
            <div className="card">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">High Risk Segments</h2>
                    <a href="/customers" className="text-primary-600 text-sm font-medium hover:text-primary-700">
                        View All Customers
                    </a>
                </div>

                {/* Search Box */}
                <div className="mb-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search segments..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Customer Segment</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Churn Rate</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Total</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Churned</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Risk Level</th>
                                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredSegments.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-8 text-center text-gray-500">
                                        {searchQuery ? `No segments found matching "${searchQuery}"` : 'No segments found'}
                                    </td>
                                </tr>
                            ) : (
                                filteredSegments.map((segment, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="py-4 font-medium text-gray-900">{segment.segment}</td>
                                        <td className="py-4 text-gray-600">{segment.churnRate}</td>
                                        <td className="py-4 text-gray-600">{segment.totalCustomers}</td>
                                        <td className="py-4 text-gray-600">{segment.churnedCustomers}</td>
                                        <td className="py-4">
                                            <span className={`badge ${getRiskBadge(segment.riskLevel)}`}>
                                                {segment.riskLevel?.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="py-4">
                                            <button className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            )}
        </div>
    )
}

export default Analytics
