import { Link } from 'react-router-dom'
import {
    FileText,
    BarChart3,
    Users,
    Sparkles,
    Shield,
    TrendingUp,
    ArrowRight,
    CheckCircle
} from 'lucide-react'

const Home = () => {
    const features = [
        {
            icon: <BarChart3 className="w-6 h-6" />,
            title: 'Advanced Analytics',
            description: 'Real-time dashboards with interactive charts and KPIs to monitor customer behavior.'
        },
        {
            icon: <Sparkles className="w-6 h-6" />,
            title: 'AI Predictions',
            description: 'Machine learning models trained on real data to predict customer churn risk.'
        },
        {
            icon: <Users className="w-6 h-6" />,
            title: 'Customer Management',
            description: 'Complete CRUD operations for managing your customer database efficiently.'
        },
        {
            icon: <Shield className="w-6 h-6" />,
            title: 'Secure Access',
            description: 'Role-based authentication with JWT security for admins and users.'
        }
    ]

    const stats = [
        { value: '7000+', label: 'Customers Analyzed' },
        { value: '3', label: 'ML Models' },
        { value: '95%', label: 'Accuracy Rate' },
        { value: '24/7', label: 'Real-time Analytics' }
    ]

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-md border-b border-gray-800">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                                <FileText className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-bold text-white">Telco Churn</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link
                                to="/login"
                                className="px-5 py-2.5 text-gray-300 hover:text-white transition-colors font-medium"
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/login"
                                className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/25"
                            >
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-sm font-medium mb-8">
                            <Sparkles className="w-4 h-4" />
                            Powered by Machine Learning
                        </div>
                        <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
                            Predict Customer Churn
                            <span className="block bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                                Before It Happens
                            </span>
                        </h1>
                        <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
                            Leverage AI-powered analytics to identify at-risk customers and take proactive
                            retention actions. Reduce churn and maximize customer lifetime value.
                        </p>
                        <div className="flex items-center justify-center gap-4">
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-xl shadow-blue-500/25 text-lg"
                            >
                                Start Analyzing
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-gray-800 text-white rounded-xl font-semibold hover:bg-gray-700 transition-all border border-gray-700 text-lg"
                            >
                                View Demo
                            </Link>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6">
                        {stats.map((stat, index) => (
                            <div
                                key={index}
                                className="text-center p-6 bg-gray-800/50 rounded-2xl border border-gray-700/50"
                            >
                                <div className="text-3xl md:text-4xl font-bold text-white mb-2">{stat.value}</div>
                                <div className="text-gray-400">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-6 bg-gray-800/30">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            Everything You Need to Reduce Churn
                        </h2>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                            A complete solution for telecommunications companies to predict,
                            analyze, and prevent customer churn.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="p-6 bg-gray-800/50 rounded-2xl border border-gray-700/50 hover:border-blue-500/50 transition-all hover:bg-gray-800/80"
                            >
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white mb-4">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                                <p className="text-gray-400">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            How It Works
                        </h2>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                            Three simple steps to start predicting and preventing customer churn.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="relative">
                            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4">
                                1
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">Import Your Data</h3>
                            <p className="text-gray-400">
                                Upload your customer dataset (CSV/Excel) with customer information and behavior data.
                            </p>
                        </div>
                        <div className="relative">
                            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4">
                                2
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">AI Analysis</h3>
                            <p className="text-gray-400">
                                Our ML models analyze patterns and calculate churn probability for each customer.
                            </p>
                        </div>
                        <div className="relative">
                            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl mb-4">
                                3
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">Take Action</h3>
                            <p className="text-gray-400">
                                Review high-risk customers and implement retention strategies with AI recommendations.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ML Models Section */}
            <section className="py-20 px-6 bg-gray-800/30">
                <div className="max-w-7xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                                Powered by 3 Machine Learning Models
                            </h2>
                            <p className="text-gray-400 text-lg mb-8">
                                We use multiple ML algorithms to ensure the most accurate predictions:
                            </p>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-400" />
                                    <span className="text-white">Logistic Regression - Baseline model</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-400" />
                                    <span className="text-white">Random Forest - Ensemble learning</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-400" />
                                    <span className="text-white">XGBoost - Gradient boosting</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700">
                            <div className="flex items-center gap-2 mb-6">
                                <TrendingUp className="w-5 h-5 text-blue-400" />
                                <span className="text-white font-semibold">Model Performance</span>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-400">Accuracy</span>
                                        <span className="text-white font-medium">94.2%</span>
                                    </div>
                                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                        <div className="h-full w-[94%] bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-400">F1 Score</span>
                                        <span className="text-white font-medium">89.7%</span>
                                    </div>
                                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                        <div className="h-full w-[90%] bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-400">ROC-AUC</span>
                                        <span className="text-white font-medium">92.5%</span>
                                    </div>
                                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                        <div className="h-full w-[92%] bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                        Ready to Reduce Customer Churn?
                    </h2>
                    <p className="text-gray-400 text-lg mb-10">
                        Start predicting churn today and take proactive steps to retain your valuable customers.
                    </p>
                    <Link
                        to="/login"
                        className="inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-xl shadow-blue-500/25 text-lg"
                    >
                        Get Started Now
                        <ArrowRight className="w-5 h-5" />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-6 border-t border-gray-800">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                            <FileText className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-gray-400">Telco Churn Management System</span>
                    </div>
                    <div className="text-gray-500 text-sm">
                        © 2026 All rights reserved. Built with MERN Stack + Machine Learning.
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Home
