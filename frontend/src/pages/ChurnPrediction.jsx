import { useState, useEffect } from 'react'
import { Eye, Circle, Search, Sparkles, ChevronDown, Download, Users, TrendingUp, BarChart3, Zap, Brain } from 'lucide-react'
import { predictChurn, getHighRiskCustomers } from '../services/churnService'
import { getCustomers } from '../services/customerService'

const ChurnPrediction = () => {
    const [loading, setLoading] = useState(false)
    const [predictionResult, setPredictionResult] = useState(null)
    const [recentPredictions, setRecentPredictions] = useState([])
    const [customersLoading, setCustomersLoading] = useState(true)

    // Customer selection from database
    const [allCustomers, setAllCustomers] = useState([])
    const [selectedCustomer, setSelectedCustomer] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [showDropdown, setShowDropdown] = useState(false)
    const [customerSearchLoading, setCustomerSearchLoading] = useState(false)

    useEffect(() => {
        fetchHighRiskCustomers()
        fetchAllCustomers()
    }, [])

    const fetchHighRiskCustomers = async () => {
        try {
            setCustomersLoading(true)
            const response = await getHighRiskCustomers(5)
            if (response.success) {
                setRecentPredictions(response.data.map(c => ({
                    id: c._id,
                    name: `Customer ${c.customerId}`,
                    customerId: c.customerId,
                    date: new Date().toLocaleDateString(),
                    probability: `${c.churnRisk === 'critical' ? '75-90' : c.churnRisk === 'high' ? '50-74' : '25-49'}%`,
                    risk: c.churnRisk,
                    initials: c.customerId?.substring(0, 2).toUpperCase() || 'CU'
                })))
            }
        } catch (error) {
            console.error('Error fetching customers:', error)
        } finally {
            setCustomersLoading(false)
        }
    }

    const fetchAllCustomers = async (search = '') => {
        try {
            setCustomerSearchLoading(true)
            const response = await getCustomers({ limit: 50, search })
            if (response.success) {
                setAllCustomers(response.data)
            }
        } catch (error) {
            console.error('Error fetching customers:', error)
        } finally {
            setCustomerSearchLoading(false)
        }
    }

    const handleSearchChange = (e) => {
        const value = e.target.value
        setSearchQuery(value)
        setShowDropdown(true)
        setTimeout(() => {
            fetchAllCustomers(value)
        }, 300)
    }

    const handleSelectCustomer = (customer) => {
        setSelectedCustomer(customer)
        setSearchQuery(customer.customerId)
        setShowDropdown(false)
    }

    const handlePredict = async (customerId) => {
        setLoading(true)
        setPredictionResult(null)

        try {
            const response = await predictChurn(customerId)
            if (response.success) {
                setPredictionResult(response.data)
            }
        } catch (error) {
            console.error('Prediction error:', error)
            alert(error.response?.data?.message || 'Failed to predict churn. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handlePredictSelected = () => {
        if (selectedCustomer) {
            handlePredict(selectedCustomer.customerId)
        } else if (searchQuery.trim()) {
            handlePredict(searchQuery.trim())
        }
    }

    const getRiskBadge = (risk) => {
        const styles = {
            low: 'bg-green-100 text-green-700',
            medium: 'bg-yellow-100 text-yellow-700',
            high: 'bg-orange-100 text-orange-700',
            critical: 'bg-red-100 text-red-700',
        }
        return styles[risk] || 'bg-gray-100 text-gray-700'
    }

    const getRiskColor = (risk) => {
        const colors = {
            low: { bg: 'bg-green-100', text: 'text-green-700', fill: '#22c55e', gradient: 'from-green-400 to-emerald-500' },
            medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', fill: '#f59e0b', gradient: 'from-yellow-400 to-amber-500' },
            high: { bg: 'bg-orange-100', text: 'text-orange-700', fill: '#f97316', gradient: 'from-orange-400 to-red-500' },
            critical: { bg: 'bg-red-100', text: 'text-red-700', fill: '#ef4444', gradient: 'from-red-500 to-rose-600' }
        }
        return colors[risk] || colors.medium
    }

    const getModelIcon = (modelName) => {
        switch (modelName) {
            case 'logisticRegression':
                return <TrendingUp className="w-5 h-5" />
            case 'randomForest':
                return <BarChart3 className="w-5 h-5" />
            case 'xgboost':
                return <Zap className="w-5 h-5" />
            default:
                return <Brain className="w-5 h-5" />
        }
    }

    const getModelColor = (modelName) => {
        switch (modelName) {
            case 'logisticRegression':
                return 'from-blue-500 to-indigo-600'
            case 'randomForest':
                return 'from-green-500 to-emerald-600'
            case 'xgboost':
                return 'from-purple-500 to-violet-600'
            default:
                return 'from-gray-500 to-gray-600'
        }
    }

    const filteredCustomers = allCustomers.filter(c =>
        c.customerId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.gender?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.contract?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="page-container space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Churn Prediction Tool</h1>
                    <p className="text-gray-500 mt-1">AI-powered analysis using 3 trained ML models.</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
                    <Circle className="w-3 h-3 fill-green-500 text-green-500" />
                    <span className="text-green-700 font-medium text-sm">3 ML Models: Ready</span>
                </div>
            </div>

            {/* Info Banner */}
            <div className="card bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-100">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-primary-600" />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">Multi-Model Prediction Engine</h3>
                        <p className="text-sm text-gray-600">
                            Select a customer to get predictions from <strong>Logistic Regression</strong>, <strong>Random Forest</strong>, and <strong>XGBoost</strong> models.
                            Results show individual model predictions and an ensemble average.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <div className="px-3 py-1.5 bg-blue-100 rounded-lg text-xs font-medium text-blue-700">Logistic</div>
                        <div className="px-3 py-1.5 bg-green-100 rounded-lg text-xs font-medium text-green-700">Random Forest</div>
                        <div className="px-3 py-1.5 bg-purple-100 rounded-lg text-xs font-medium text-purple-700">XGBoost</div>
                    </div>
                </div>
            </div>

            {/* Customer Selection from Database */}
            <div className="card">
                <div className="flex items-center gap-2 mb-4">
                    <Users className="w-5 h-5 text-primary-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Select Customer from Database</h3>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Customer Search/Select */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search or Select Customer
                        </label>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={handleSearchChange}
                                onFocus={() => setShowDropdown(true)}
                                placeholder="Search by Customer ID, Gender, Contract..."
                                className="input pl-12 w-full pr-10"
                            />
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        </div>

                        {/* Dropdown */}
                        {showDropdown && (
                            <div className="absolute z-20 mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 max-h-64 overflow-y-auto">
                                {customerSearchLoading ? (
                                    <div className="p-4 text-center text-gray-500">
                                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary-600 border-t-transparent mx-auto mb-2"></div>
                                        Loading customers...
                                    </div>
                                ) : filteredCustomers.length === 0 ? (
                                    <div className="p-4 text-center text-gray-500">
                                        No customers found
                                    </div>
                                ) : (
                                    filteredCustomers.slice(0, 10).map((customer) => (
                                        <button
                                            key={customer._id}
                                            onClick={() => handleSelectCustomer(customer)}
                                            className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 border-b border-gray-100 last:border-b-0"
                                        >
                                            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                                                {customer.customerId?.substring(0, 2).toUpperCase() || 'CU'}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900">{customer.customerId}</p>
                                                <p className="text-sm text-gray-500">
                                                    {customer.gender} • {customer.contract} • ${customer.monthlyCharges}/mo
                                                </p>
                                            </div>
                                            <span className={`badge ${getRiskBadge(customer.churnRisk)}`}>
                                                {customer.churnRisk?.toUpperCase() || 'N/A'}
                                            </span>
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Selected Customer Preview */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Selected Customer
                        </label>
                        {selectedCustomer ? (
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                                        {selectedCustomer.customerId?.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{selectedCustomer.customerId}</p>
                                        <p className="text-sm text-gray-500">{selectedCustomer.gender}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Contract:</span>
                                        <span className="text-gray-900">{selectedCustomer.contract}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Tenure:</span>
                                        <span className="text-gray-900">{selectedCustomer.tenure} months</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Monthly:</span>
                                        <span className="text-gray-900">${selectedCustomer.monthlyCharges}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Internet:</span>
                                        <span className="text-gray-900">{selectedCustomer.internetService}</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-center text-gray-500">
                                <Users className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                Select a customer from the dropdown
                            </div>
                        )}
                    </div>
                </div>

                {/* Predict Button */}
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={handlePredictSelected}
                        disabled={loading || (!selectedCustomer && !searchQuery.trim())}
                        className="btn-primary disabled:opacity-50 min-w-[200px]"
                    >
                        {loading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Running 3 Models...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                Run All 3 Model Predictions
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* ========================================== */}
            {/* PREDICTION RESULTS - ALL 3 MODELS */}
            {/* ========================================== */}
            {predictionResult && (
                <div className="space-y-6">
                    {/* Ensemble Result Header */}
                    <div className="card bg-gradient-to-r from-gray-900 to-gray-800 text-white">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
                                    <Brain className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Ensemble Prediction (Weighted Average)</p>
                                    <h2 className="text-3xl font-bold">{predictionResult.churnProbability}% Churn Risk</h2>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRiskColor(predictionResult.riskLevel).bg} ${getRiskColor(predictionResult.riskLevel).text}`}>
                                            {predictionResult.riskLevel?.toUpperCase()} RISK
                                        </span>
                                        <span className="text-gray-400 text-sm">
                                            Customer: {predictionResult.customerId}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            {predictionResult.bestModel && (
                                <div className="text-right">
                                    <p className="text-gray-400 text-sm">Best Model</p>
                                    <p className="text-xl font-semibold">{predictionResult.bestModel.name}</p>
                                    <p className="text-gray-400 text-sm">Accuracy: {predictionResult.bestModel.accuracy}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Individual Model Predictions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Model 1: Logistic Regression */}
                        {predictionResult.modelPredictions?.logisticRegression && (
                            <div className="card border-2 border-blue-100 hover:border-blue-300 transition-colors">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white">
                                        <TrendingUp className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Logistic Regression</h3>
                                        <p className="text-xs text-gray-500">Linear Classification Model</p>
                                    </div>
                                </div>

                                {/* Probability Gauge */}
                                <div className="text-center mb-4">
                                    <div className="relative w-24 h-24 mx-auto">
                                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                            <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="10" />
                                            <circle
                                                cx="50" cy="50" r="40" fill="none"
                                                stroke="#3b82f6" strokeWidth="10" strokeLinecap="round"
                                                strokeDasharray={`${predictionResult.modelPredictions.logisticRegression.probability * 2.51} 251`}
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-2xl font-bold text-gray-900">
                                                {predictionResult.modelPredictions.logisticRegression.probability}%
                                            </span>
                                        </div>
                                    </div>
                                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${getRiskBadge(predictionResult.modelPredictions.logisticRegression.riskLevel)}`}>
                                        {predictionResult.modelPredictions.logisticRegression.riskLevel?.toUpperCase()}
                                    </span>
                                </div>

                                {/* Model Info */}
                                <div className="border-t border-gray-100 pt-4">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500">Confidence:</span>
                                        <span className="font-medium text-gray-900">{predictionResult.modelPredictions.logisticRegression.confidence}%</span>
                                    </div>
                                    <p className="text-xs text-gray-500">{predictionResult.modelPredictions.logisticRegression.description}</p>
                                </div>

                                {/* Key Drivers */}
                                {predictionResult.modelPredictions.logisticRegression.keyDrivers?.length > 0 && (
                                    <div className="mt-4 border-t border-gray-100 pt-4">
                                        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Key Factors</p>
                                        <div className="space-y-2">
                                            {predictionResult.modelPredictions.logisticRegression.keyDrivers.map((driver, i) => (
                                                <div key={i} className="text-xs bg-blue-50 p-2 rounded-lg">
                                                    <span className="font-medium text-blue-700">{driver.factor}</span>
                                                    {driver.coefficient && (
                                                        <span className="text-blue-500 ml-2">coef: {driver.coefficient}</span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Model 2: Random Forest */}
                        {predictionResult.modelPredictions?.randomForest && (
                            <div className="card border-2 border-green-100 hover:border-green-300 transition-colors">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white">
                                        <BarChart3 className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">Random Forest</h3>
                                        <p className="text-xs text-gray-500">100 Decision Trees Ensemble</p>
                                    </div>
                                </div>

                                {/* Probability Gauge */}
                                <div className="text-center mb-4">
                                    <div className="relative w-24 h-24 mx-auto">
                                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                            <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="10" />
                                            <circle
                                                cx="50" cy="50" r="40" fill="none"
                                                stroke="#22c55e" strokeWidth="10" strokeLinecap="round"
                                                strokeDasharray={`${predictionResult.modelPredictions.randomForest.probability * 2.51} 251`}
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-2xl font-bold text-gray-900">
                                                {predictionResult.modelPredictions.randomForest.probability}%
                                            </span>
                                        </div>
                                    </div>
                                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${getRiskBadge(predictionResult.modelPredictions.randomForest.riskLevel)}`}>
                                        {predictionResult.modelPredictions.randomForest.riskLevel?.toUpperCase()}
                                    </span>
                                </div>

                                {/* Model Info */}
                                <div className="border-t border-gray-100 pt-4">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500">Confidence:</span>
                                        <span className="font-medium text-gray-900">{predictionResult.modelPredictions.randomForest.confidence}%</span>
                                    </div>
                                    <p className="text-xs text-gray-500">{predictionResult.modelPredictions.randomForest.description}</p>
                                </div>

                                {/* Feature Importance */}
                                {predictionResult.modelPredictions.randomForest.featureImportance && (
                                    <div className="mt-4 border-t border-gray-100 pt-4">
                                        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Top Feature Importance</p>
                                        <div className="space-y-1">
                                            {Object.entries(predictionResult.modelPredictions.randomForest.featureImportance)
                                                .slice(0, 4)
                                                .map(([feature, importance], i) => (
                                                    <div key={i} className="flex items-center gap-2">
                                                        <div className="flex-1 bg-gray-100 rounded-full h-2">
                                                            <div
                                                                className="bg-green-500 h-2 rounded-full"
                                                                style={{ width: `${importance * 100}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-xs text-gray-600 w-24 truncate">{feature}</span>
                                                        <span className="text-xs font-medium text-gray-900">{(importance * 100).toFixed(0)}%</span>
                                                    </div>
                                                ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Model 3: XGBoost */}
                        {predictionResult.modelPredictions?.xgboost && (
                            <div className="card border-2 border-purple-100 hover:border-purple-300 transition-colors">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white">
                                        <Zap className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">XGBoost</h3>
                                        <p className="text-xs text-gray-500">Gradient Boosting (Best Accuracy)</p>
                                    </div>
                                </div>

                                {/* Probability Gauge */}
                                <div className="text-center mb-4">
                                    <div className="relative w-24 h-24 mx-auto">
                                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                            <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="10" />
                                            <circle
                                                cx="50" cy="50" r="40" fill="none"
                                                stroke="#8b5cf6" strokeWidth="10" strokeLinecap="round"
                                                strokeDasharray={`${predictionResult.modelPredictions.xgboost.probability * 2.51} 251`}
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-2xl font-bold text-gray-900">
                                                {predictionResult.modelPredictions.xgboost.probability}%
                                            </span>
                                        </div>
                                    </div>
                                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${getRiskBadge(predictionResult.modelPredictions.xgboost.riskLevel)}`}>
                                        {predictionResult.modelPredictions.xgboost.riskLevel?.toUpperCase()}
                                    </span>
                                </div>

                                {/* Model Info */}
                                <div className="border-t border-gray-100 pt-4">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500">Confidence:</span>
                                        <span className="font-medium text-gray-900">{predictionResult.modelPredictions.xgboost.confidence}%</span>
                                    </div>
                                    <p className="text-xs text-gray-500">{predictionResult.modelPredictions.xgboost.description}</p>
                                </div>

                                {/* Key Drivers */}
                                {predictionResult.modelPredictions.xgboost.keyDrivers?.length > 0 && (
                                    <div className="mt-4 border-t border-gray-100 pt-4">
                                        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Gain Scores</p>
                                        <div className="space-y-2">
                                            {predictionResult.modelPredictions.xgboost.keyDrivers.map((driver, i) => (
                                                <div key={i} className="text-xs bg-purple-50 p-2 rounded-lg">
                                                    <span className="font-medium text-purple-700">{driver.factor}</span>
                                                    {driver.gainScore && (
                                                        <span className="text-purple-500 ml-2">gain: {driver.gainScore}</span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Model Comparison Chart */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Prediction Comparison</h3>
                        <div className="flex items-end gap-6 h-48">
                            {predictionResult.modelPredictions?.logisticRegression && (
                                <div className="flex-1 flex flex-col items-center">
                                    <div className="w-full bg-gray-100 rounded-t-lg relative" style={{ height: '100%' }}>
                                        <div
                                            className="absolute bottom-0 w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all duration-500"
                                            style={{ height: `${predictionResult.modelPredictions.logisticRegression.probability}%` }}
                                        >
                                            <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-sm font-bold text-gray-900">
                                                {predictionResult.modelPredictions.logisticRegression.probability}%
                                            </span>
                                        </div>
                                    </div>
                                    <p className="mt-2 text-sm font-medium text-gray-700">Logistic</p>
                                    <p className="text-xs text-gray-500">87.9% acc</p>
                                </div>
                            )}
                            {predictionResult.modelPredictions?.randomForest && (
                                <div className="flex-1 flex flex-col items-center">
                                    <div className="w-full bg-gray-100 rounded-t-lg relative" style={{ height: '100%' }}>
                                        <div
                                            className="absolute bottom-0 w-full bg-gradient-to-t from-green-600 to-green-400 rounded-t-lg transition-all duration-500"
                                            style={{ height: `${predictionResult.modelPredictions.randomForest.probability}%` }}
                                        >
                                            <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-sm font-bold text-gray-900">
                                                {predictionResult.modelPredictions.randomForest.probability}%
                                            </span>
                                        </div>
                                    </div>
                                    <p className="mt-2 text-sm font-medium text-gray-700">Random Forest</p>
                                    <p className="text-xs text-gray-500">91.2% acc</p>
                                </div>
                            )}
                            {predictionResult.modelPredictions?.xgboost && (
                                <div className="flex-1 flex flex-col items-center">
                                    <div className="w-full bg-gray-100 rounded-t-lg relative" style={{ height: '100%' }}>
                                        <div
                                            className="absolute bottom-0 w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-lg transition-all duration-500"
                                            style={{ height: `${predictionResult.modelPredictions.xgboost.probability}%` }}
                                        >
                                            <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-sm font-bold text-gray-900">
                                                {predictionResult.modelPredictions.xgboost.probability}%
                                            </span>
                                        </div>
                                    </div>
                                    <p className="mt-2 text-sm font-medium text-gray-700">XGBoost</p>
                                    <p className="text-xs text-gray-500">94.2% acc</p>
                                </div>
                            )}
                            <div className="flex-1 flex flex-col items-center">
                                <div className="w-full bg-gray-100 rounded-t-lg relative" style={{ height: '100%' }}>
                                    <div
                                        className="absolute bottom-0 w-full bg-gradient-to-t from-gray-800 to-gray-600 rounded-t-lg transition-all duration-500"
                                        style={{ height: `${predictionResult.churnProbability}%` }}
                                    >
                                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-sm font-bold text-gray-900">
                                            {predictionResult.churnProbability}%
                                        </span>
                                    </div>
                                </div>
                                <p className="mt-2 text-sm font-medium text-gray-700">Ensemble</p>
                                <p className="text-xs text-gray-500">weighted avg</p>
                            </div>
                        </div>
                    </div>

                    {/* Recommendations */}
                    {predictionResult.recommendations?.length > 0 && (
                        <div className="card">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {predictionResult.recommendations.map((rec, i) => (
                                    <div key={i} className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl">
                                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 text-blue-600 font-bold">
                                            {i + 1}
                                        </div>
                                        <p className="text-gray-700">{rec}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default ChurnPrediction
