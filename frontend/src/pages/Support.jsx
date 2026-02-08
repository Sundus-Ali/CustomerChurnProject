import { useState } from 'react'
import { Search, Book, MessageCircle, FileText, ExternalLink, ChevronRight, Mail, Phone, Clock } from 'lucide-react'

const Support = () => {
    const [searchQuery, setSearchQuery] = useState('')
    const [activeCategory, setActiveCategory] = useState('all')

    const categories = [
        { id: 'all', label: 'All Topics' },
        { id: 'getting-started', label: 'Getting Started' },
        { id: 'customers', label: 'Customer Management' },
        { id: 'analytics', label: 'Analytics & Reports' },
        { id: 'predictions', label: 'Churn Predictions' },
        { id: 'account', label: 'Account & Billing' },
    ]

    const articles = [
        {
            id: 1,
            category: 'getting-started',
            title: 'Getting Started with Telco Churn Portal',
            description: 'Learn the basics of navigating and using the dashboard effectively.',
            readTime: '5 min'
        },
        {
            id: 2,
            category: 'customers',
            title: 'How to Add and Manage Customers',
            description: 'Step-by-step guide to adding, editing, and managing customer records.',
            readTime: '4 min'
        },
        {
            id: 3,
            category: 'customers',
            title: 'Understanding Customer Risk Levels',
            description: 'Learn what different risk levels mean and how they are calculated.',
            readTime: '3 min'
        },
        {
            id: 4,
            category: 'analytics',
            title: 'Reading Analytics Reports',
            description: 'How to interpret charts, KPIs, and trend data in the analytics dashboard.',
            readTime: '6 min'
        },
        {
            id: 5,
            category: 'analytics',
            title: 'Exporting Reports to CSV',
            description: 'Export your data and reports for external analysis.',
            readTime: '2 min'
        },
        {
            id: 6,
            category: 'predictions',
            title: 'Using the AI Churn Prediction Tool',
            description: 'How to run predictions and understand the risk factors.',
            readTime: '5 min'
        },
        {
            id: 7,
            category: 'predictions',
            title: 'Acting on Prediction Recommendations',
            description: 'Best practices for customer retention based on AI insights.',
            readTime: '4 min'
        },
        {
            id: 8,
            category: 'account',
            title: 'Managing Your Account Settings',
            description: 'Update your profile, notifications, and security settings.',
            readTime: '3 min'
        },
    ]

    // Filter articles
    const filteredArticles = articles.filter(article => {
        const matchesCategory = activeCategory === 'all' || article.category === activeCategory
        const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            article.description.toLowerCase().includes(searchQuery.toLowerCase())
        return matchesCategory && matchesSearch
    })

    return (
        <div className="page-container">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Help Center</h1>
                <p className="text-gray-500 mt-1">Find answers to your questions and get support.</p>
            </div>

            {/* Search Bar */}
            <div className="card mb-6">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search for help articles..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 text-lg border-0 focus:ring-0"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Categories Sidebar */}
                <div className="lg:col-span-1">
                    <div className="card p-2">
                        <h3 className="px-4 py-2 text-sm font-semibold text-gray-500 uppercase">Categories</h3>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => setActiveCategory(category.id)}
                                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors ${activeCategory === category.id
                                        ? 'bg-primary-50 text-primary-600'
                                        : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <span className="font-medium">{category.label}</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        ))}
                    </div>

                    {/* Contact Support */}
                    <div className="card mt-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Need More Help?</h3>
                        <div className="space-y-4">
                            <a href="mailto:support@telco-churn.com" className="flex items-center gap-3 text-gray-600 hover:text-primary-600">
                                <Mail className="w-5 h-5" />
                                <span>support@telco-churn.com</span>
                            </a>
                            <a href="tel:+1-555-0100" className="flex items-center gap-3 text-gray-600 hover:text-primary-600">
                                <Phone className="w-5 h-5" />
                                <span>+1-555-0100</span>
                            </a>
                            <div className="flex items-center gap-3 text-gray-500">
                                <Clock className="w-5 h-5" />
                                <span>Mon-Fri, 9AM-6PM EST</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Articles */}
                <div className="lg:col-span-3">
                    <div className="space-y-4">
                        {filteredArticles.length === 0 ? (
                            <div className="card text-center py-12">
                                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No articles found</h3>
                                <p className="text-gray-500">Try a different search term or category.</p>
                            </div>
                        ) : (
                            filteredArticles.map((article) => (
                                <div key={article.id} className="card hover:shadow-card-hover transition-shadow cursor-pointer">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Book className="w-4 h-4 text-primary-600" />
                                                <span className="text-xs font-medium text-primary-600 uppercase">
                                                    {categories.find(c => c.id === article.category)?.label}
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-semibold text-gray-900 mb-1">{article.title}</h3>
                                            <p className="text-gray-500">{article.description}</p>
                                            <div className="flex items-center gap-2 mt-3 text-sm text-gray-400">
                                                <Clock className="w-4 h-4" />
                                                <span>{article.readTime} read</span>
                                            </div>
                                        </div>
                                        <ExternalLink className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        <div className="card bg-gradient-to-br from-primary-50 to-blue-50 border border-primary-100">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                                    <MessageCircle className="w-6 h-6 text-primary-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">Live Chat</h3>
                                    <p className="text-sm text-gray-500">Chat with our support team</p>
                                </div>
                            </div>
                            <button className="mt-4 btn-primary w-full">Start Chat</button>
                        </div>
                        <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                    <FileText className="w-6 h-6 text-green-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">Submit Ticket</h3>
                                    <p className="text-sm text-gray-500">Create a support request</p>
                                </div>
                            </div>
                            <button className="mt-4 btn-secondary w-full border-green-300 text-green-700 hover:bg-green-50">
                                Create Ticket
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Support
