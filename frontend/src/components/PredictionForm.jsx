import { useState } from 'react'
import { Search, AlertCircle, CheckCircle, XCircle, User, FileText, Sparkles } from 'lucide-react'

const PredictionForm = ({ onPredict, loading, result }) => {
    const [customerId, setCustomerId] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (customerId.trim()) {
            onPredict(customerId.trim())
        }
    }

    const getRiskColor = (risk) => {
        const colors = {
            low: { bg: 'bg-green-100', text: 'text-green-700', fill: '#22c55e' },
            medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', fill: '#f59e0b' },
            high: { bg: 'bg-orange-100', text: 'text-orange-700', fill: '#f97316' },
            critical: { bg: 'bg-red-100', text: 'text-red-700', fill: '#ef4444' }
        }
        return colors[risk] || colors.medium
    }

    const getImpactColor = (impact) => {
        const colors = {
            high: 'text-red-600 bg-red-50',
            medium: 'text-yellow-600 bg-yellow-50',
            low: 'text-green-600 bg-green-50'
        }
        return colors[impact] || colors.medium
    }

    return (
        <div className="space-y-6">
            {/* Search Form */}
            <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Customer</h3>
                <form onSubmit={handleSubmit}>
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={customerId}
                                onChange={(e) => setCustomerId(e.target.value)}
                                placeholder="Enter customer ID (e.g., 7590-VHVEG)"
                                className="input pl-12 w-full"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading || !customerId.trim()}
                            className="btn-primary disabled:opacity-50 min-w-[180px]"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4" />
                                    Predict Churn
                                </>
                            )}
                        </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                        Enter a customer ID from your Dataset 4 to get churn probability prediction.
                    </p>
                </form>
            </div>

            {/* Prediction Results */}
            {result && (
                <div className="card bg-gradient-to-br from-white to-gray-50">
                    <div className="flex items-center gap-2 mb-6">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Prediction Results</h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Customer Info & Risk Gauge */}
                        <div className="space-y-6">
                            {/* Customer Card */}
                            <div className="bg-white rounded-xl p-4 border border-gray-100">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                                        {result.customerId?.substring(0, 2).toUpperCase() || 'CU'}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-900">{result.customerName || result.customerId}</h4>
                                        <p className="text-sm text-gray-500">ID: {result.customerId}</p>
                                    </div>
                                </div>
                                {result.features && (
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Contract:</span>
                                            <span className="text-gray-900">{result.features.contract}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Tenure:</span>
                                            <span className="text-gray-900">{result.features.tenure} months</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Monthly:</span>
                                            <span className="text-gray-900">${result.features.monthlyCharges}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Internet:</span>
                                            <span className="text-gray-900">{result.features.internetService}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Risk Gauge */}
                            <div className="bg-white rounded-xl p-6 border border-gray-100 text-center">
                                <div className="relative w-32 h-32 mx-auto mb-4">
                                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r="40"
                                            fill="none"
                                            stroke="#e5e7eb"
                                            strokeWidth="12"
                                        />
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r="40"
                                            fill="none"
                                            stroke={getRiskColor(result.riskLevel).fill}
                                            strokeWidth="12"
                                            strokeLinecap="round"
                                            strokeDasharray={`${result.churnProbability * 2.51} 251`}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-3xl font-bold text-gray-900">{result.churnProbability}%</span>
                                    </div>
                                </div>
                                <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${getRiskColor(result.riskLevel).bg} ${getRiskColor(result.riskLevel).text}`}>
                                    {result.riskLevel?.toUpperCase()} RISK
                                </div>
                            </div>
                        </div>

                        {/* Key Drivers */}
                        <div className="bg-white rounded-xl p-4 border border-gray-100">
                            <div className="flex items-center gap-2 mb-4">
                                <AlertCircle className="w-5 h-5 text-orange-600" />
                                <h4 className="font-semibold text-gray-900">Key Churn Drivers</h4>
                            </div>
                            <div className="space-y-3">
                                {result.keyDrivers?.length > 0 ? (
                                    result.keyDrivers.map((driver, index) => (
                                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-medium text-gray-900">{driver.factor}</span>
                                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${getImpactColor(driver.impact)}`}>
                                                    {driver.impact?.toUpperCase()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500">{driver.description}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-sm">No significant risk factors identified.</p>
                                )}
                            </div>
                        </div>

                        {/* Recommendations */}
                        <div className="bg-white rounded-xl p-4 border border-gray-100">
                            <div className="flex items-center gap-2 mb-4">
                                <FileText className="w-5 h-5 text-blue-600" />
                                <h4 className="font-semibold text-gray-900">AI Recommendations</h4>
                            </div>
                            <div className="space-y-3">
                                {result.recommendations?.length > 0 ? (
                                    result.recommendations.map((rec, index) => (
                                        <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 text-blue-600 text-sm font-medium">
                                                {index + 1}
                                            </div>
                                            <p className="text-sm text-gray-700">{rec}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-sm">No recommendations needed for low-risk customer.</p>
                                )}
                            </div>

                            {result.churnProbability > 50 && (
                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    <button className="btn-primary w-full">
                                        Schedule Retention Call
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default PredictionForm
