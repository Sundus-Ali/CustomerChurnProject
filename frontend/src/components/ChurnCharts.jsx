import { useState, useEffect } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell,
    LineChart, Line, Area, AreaChart
} from 'recharts'
import { getChurnTrends } from '../services/churnService'

// Color palette
const COLORS = {
    primary: '#3b82f6',
    success: '#22c55e',
    danger: '#ef4444',
    warning: '#f59e0b',
    purple: '#8b5cf6'
}

// Custom tooltip
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-lg border border-gray-100">
                <p className="text-sm font-medium text-gray-900 mb-1">{label}</p>
                {payload.map((entry, index) => (
                    <p key={index} className="text-sm" style={{ color: entry.color }}>
                        {entry.name}: {entry.value.toLocaleString()}{typeof entry.value === 'number' && entry.value < 100 ? '%' : ''}
                    </p>
                ))}
            </div>
        )
    }
    return null
}

// Churn by Contract Bar Chart
export const ChurnByContractChart = ({ data = [] }) => {
    // Format data for chart
    const chartData = data.map(item => ({
        name: item.name,
        Churned: item.churned,
        Retained: item.retained
    }))

    return (
        <div className="card h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Churn by Contract Type</h3>
            </div>
            <div className="h-72">
                {chartData.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        No data available. Import Dataset 4 first.
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#6b7280" />
                            <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} />
                            <Bar dataKey="Churned" fill={COLORS.danger} radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Retained" fill={COLORS.success} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    )
}

// Retention Pie Chart
export const RetentionPieChart = ({ data = [] }) => {
    const chartData = data.length > 0 ? data : [
        { name: 'Retained', value: 0, color: COLORS.success },
        { name: 'Churned', value: 0, color: COLORS.danger }
    ]

    return (
        <div className="card h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Retention Split</h3>
            </div>
            <div className="h-72">
                {data.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        No data available
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={90}
                                paddingAngle={2}
                                dataKey="value"
                                label={({ name, value }) => `${name}: ${value}%`}
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color || COLORS.primary} />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>
            <div className="flex justify-center gap-6 mt-4">
                {chartData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color || COLORS.primary }}></div>
                        <span className="text-sm text-gray-600">{item.name}: {item.value || 0}%</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// Monthly Trends Line Chart
export const MonthlyTrendsChart = ({ data = [] }) => {
    const chartData = data.length > 0 ? data : []

    return (
        <div className="card">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Retention & Churn Trends by Tenure</h3>
                <span className="text-sm text-gray-500">Grouped by customer tenure periods</span>
            </div>
            <div className="h-80">
                {chartData.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        No data available. Import Dataset 4 first.
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorRetention" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={COLORS.success} stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorChurn" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={COLORS.danger} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={COLORS.danger} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#6b7280" />
                            <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" unit="%" />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} />
                            <Area
                                type="monotone"
                                dataKey="retentionRate"
                                name="Retention Rate"
                                stroke={COLORS.success}
                                fillOpacity={1}
                                fill="url(#colorRetention)"
                            />
                            <Area
                                type="monotone"
                                dataKey="churnRate"
                                name="Churn Rate"
                                stroke={COLORS.danger}
                                fillOpacity={1}
                                fill="url(#colorChurn)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    )
}

// Weekly Trend Chart (for Dashboard)
export const WeeklyTrendChart = () => {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await getChurnTrends()
                if (response.success) {
                    setData(response.data.slice(0, 6)) // Show first 6 periods
                }
            } catch (error) {
                console.error('Error fetching trends:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    return (
        <div className="card">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Retention Trends by Tenure</h3>
                <span className="text-sm text-gray-500">Customer tenure distribution</span>
            </div>
            <div className="h-64">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
                    </div>
                ) : data.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        No data available
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#6b7280" />
                            <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" unit="%" />
                            <Tooltip content={<CustomTooltip />} />
                            <Line
                                type="monotone"
                                dataKey="retentionRate"
                                name="Retention"
                                stroke={COLORS.success}
                                strokeWidth={2}
                                dot={{ fill: COLORS.success, strokeWidth: 2 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="churnRate"
                                name="Churn"
                                stroke={COLORS.danger}
                                strokeWidth={2}
                                dot={{ fill: COLORS.danger, strokeWidth: 2 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    )
}

export default {
    ChurnByContractChart,
    RetentionPieChart,
    MonthlyTrendsChart,
    WeeklyTrendChart
}
