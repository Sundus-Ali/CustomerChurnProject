import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import Analytics from './pages/Analytics'
import ChurnPrediction from './pages/ChurnPrediction'
import Settings from './pages/Settings'
import Support from './pages/Support'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
            </div>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    return children
}

// Role-based Protected Route Component
const RoleProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
            </div>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
                    <p className="text-gray-600 mb-4">You don't have permission to access this page.</p>
                    <Navigate to="/dashboard" replace />
                </div>
            </div>
        )
    }

    return children
}

// Layout Component for authenticated pages
const DashboardLayout = ({ children }) => {
    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <div className="flex-1 flex flex-col ml-64">
                <Navbar />
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}

function App() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={
                <ProtectedRoute>
                    <DashboardLayout>
                        <Dashboard />
                    </DashboardLayout>
                </ProtectedRoute>
            } />

            <Route path="/customers" element={
                <ProtectedRoute>
                    <DashboardLayout>
                        <Customers />
                    </DashboardLayout>
                </ProtectedRoute>
            } />

            <Route path="/analytics" element={
                <ProtectedRoute>
                    <DashboardLayout>
                        <Analytics />
                    </DashboardLayout>
                </ProtectedRoute>
            } />

            <Route path="/predictions" element={
                <ProtectedRoute>
                    <DashboardLayout>
                        <ChurnPrediction />
                    </DashboardLayout>
                </ProtectedRoute>
            } />

            <Route path="/settings" element={
                <ProtectedRoute>
                    <RoleProtectedRoute allowedRoles={['admin', 'support']}>
                        <DashboardLayout>
                            <Settings />
                        </DashboardLayout>
                    </RoleProtectedRoute>
                </ProtectedRoute>
            } />

            <Route path="/support" element={
                <ProtectedRoute>
                    <DashboardLayout>
                        <Support />
                    </DashboardLayout>
                </ProtectedRoute>
            } />

            <Route path="/help" element={
                <ProtectedRoute>
                    <DashboardLayout>
                        <Support />
                    </DashboardLayout>
                </ProtectedRoute>
            } />

            {/* Catch all - redirect to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    )
}

export default App
