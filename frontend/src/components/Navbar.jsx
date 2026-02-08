import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, Bell, MessageSquare, ChevronDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
    const { user } = useAuth()
    const location = useLocation()
    const [searchQuery, setSearchQuery] = useState('')

    // Get page title from route
    const getPageTitle = () => {
        const path = location.pathname
        if (path === '/' || path === '/dashboard') return 'Dashboard Overview'
        if (path === '/customers') return 'Customer Management'
        if (path === '/analytics') return 'Churn Analytics Overview'
        if (path === '/predictions') return 'Churn Prediction Tool'
        return 'Telco Admin'
    }

    // Get breadcrumb
    const getBreadcrumb = () => {
        const path = location.pathname
        if (path === '/' || path === '/dashboard') return ['Admin', 'Dashboard Overview']
        if (path === '/customers') return ['Dashboard', 'Customer Management']
        if (path === '/analytics') return ['Dashboard', 'Analytics']
        if (path === '/predictions') return ['Dashboard', 'Predictions']
        return ['Dashboard']
    }

    const breadcrumb = getBreadcrumb()

    return (
        <header className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
                {/* Breadcrumb */}
                <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                        {breadcrumb.map((item, index) => (
                            <span key={index} className="flex items-center gap-2">
                                {index > 0 && <span>›</span>}
                                <span className={index === breadcrumb.length - 1 ? 'text-gray-900' : ''}>
                                    {item}
                                </span>
                            </span>
                        ))}
                    </div>
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search customers..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-64 pl-10 pr-4 py-2 bg-gray-100 border-0 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-primary-500 transition-all"
                        />
                    </div>

                    {/* Notifications */}
                    <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    </button>

                    {/* Messages */}
                    <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                        <MessageSquare className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </header>
    )
}

export default Navbar
