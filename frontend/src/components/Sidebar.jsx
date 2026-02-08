import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
    LayoutDashboard,
    Users,
    BarChart3,
    TrendingUp,
    Settings,
    HelpCircle,
    LogOut,
    FileText,
    Shield,
    UserCircle
} from 'lucide-react'

const Sidebar = () => {
    const { user, logout, isAdmin, canEdit } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    // Role-based badge colors
    const getRoleBadge = (role) => {
        switch (role) {
            case 'admin':
                return { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Admin' }
            case 'support':
                return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', label: 'Support' }
            case 'user':
            default:
                return { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'User' }
        }
    }

    const roleBadge = getRoleBadge(user?.role)

    // Main navigation - available to all users
    const mainLinks = [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'support', 'user'] },
        { to: '/customers', icon: Users, label: 'Customers', roles: ['admin', 'support', 'user'] },
        { to: '/analytics', icon: BarChart3, label: 'Analytics', roles: ['admin', 'support', 'user'] },
        { to: '/predictions', icon: TrendingUp, label: 'Predictions', roles: ['admin', 'support', 'user'] },
    ]

    // Support section - settings only for admin/support
    const supportLinks = [
        { to: '/settings', icon: Settings, label: 'Settings', roles: ['admin', 'support'] },
        { to: '/support', icon: HelpCircle, label: 'Help Center', roles: ['admin', 'support', 'user'] },
    ]

    // Filter links based on user role
    const filterByRole = (links) => {
        return links.filter(link => link.roles.includes(user?.role || 'user'))
    }

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar-bg flex flex-col z-50">
            {/* Logo */}
            <div className="p-5 border-b border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-white font-semibold text-lg">Telco Portal</h1>
                        <p className="text-gray-500 text-xs uppercase tracking-wider">Churn Management</p>
                    </div>
                </div>
            </div>

            {/* Main Navigation */}
            <nav className="flex-1 px-3 py-4 overflow-y-auto">
                <ul className="space-y-1">
                    {filterByRole(mainLinks).map(({ to, icon: Icon, label }) => (
                        <li key={to}>
                            <NavLink
                                to={to}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                                }
                            >
                                <Icon className="w-5 h-5" />
                                <span>{label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>

                {/* Support Section */}
                <div className="mt-8">
                    <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        Support
                    </p>
                    <ul className="space-y-1">
                        {filterByRole(supportLinks).map(({ to, icon: Icon, label }) => (
                            <li key={to}>
                                <NavLink
                                    to={to}
                                    className={({ isActive }) =>
                                        `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                                    }
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Access Level Info for non-admin users */}
                {!isAdmin() && (
                    <div className="mt-8 mx-2 p-3 bg-gray-800/50 rounded-lg border border-gray-700">
                        <div className="flex items-center gap-2 text-gray-400 text-xs">
                            <Shield className="w-4 h-4" />
                            <span>Limited Access Mode</span>
                        </div>
                        <p className="text-gray-500 text-xs mt-1">
                            {user?.role === 'user'
                                ? 'View-only access. Contact admin for more permissions.'
                                : 'Some features require admin access.'}
                        </p>
                    </div>
                )}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-semibold">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">{user?.name || 'User'}</p>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${roleBadge.bg} ${roleBadge.text}`}>
                            {user?.role === 'admin' ? <Shield className="w-3 h-3" /> : <UserCircle className="w-3 h-3" />}
                            {roleBadge.label}
                        </span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                        title="Logout"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </aside>
    )
}

export default Sidebar
