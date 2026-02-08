import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // Check for existing token on mount
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token')
            const storedUser = localStorage.getItem('user')

            if (token && storedUser) {
                try {
                    // Try to validate with backend
                    const response = await authService.getMe()
                    setUser(response.user)
                } catch (error) {
                    // If backend is unavailable, use stored user
                    try {
                        setUser(JSON.parse(storedUser))
                    } catch {
                        localStorage.removeItem('token')
                        localStorage.removeItem('user')
                    }
                }
            }
            setLoading(false)
        }
        checkAuth()
    }, [])

    const login = async (email, password) => {
        try {
            const response = await authService.login(email, password)
            localStorage.setItem('token', response.token)
            localStorage.setItem('user', JSON.stringify(response.user))
            setUser(response.user)
            return response
        } catch (error) {
            // If backend is unavailable, use mock authentication for demo
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                // Demo mode - allow login with any credentials
                const mockUser = {
                    id: 'demo-user-1',
                    name: email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                    email: email,
                    role: 'admin'
                }
                const mockToken = 'demo-token-' + Date.now()
                localStorage.setItem('token', mockToken)
                localStorage.setItem('user', JSON.stringify(mockUser))
                setUser(mockUser)
                return { token: mockToken, user: mockUser }
            }
            throw error
        }
    }

    const register = async (name, email, password, role = 'admin') => {
        try {
            const response = await authService.register(name, email, password, role)
            localStorage.setItem('token', response.token)
            localStorage.setItem('user', JSON.stringify(response.user))
            setUser(response.user)
            return response
        } catch (error) {
            // If backend is unavailable, use mock registration for demo
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                // Demo mode - create mock user
                const mockUser = {
                    id: 'demo-user-' + Date.now(),
                    name: name,
                    email: email,
                    role: role
                }
                const mockToken = 'demo-token-' + Date.now()
                localStorage.setItem('token', mockToken)
                localStorage.setItem('user', JSON.stringify(mockUser))
                setUser(mockUser)
                return { token: mockToken, user: mockUser }
            }
            throw error
        }
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
    }

    // Role checking helpers
    const isAdmin = () => user?.role === 'admin'
    const isSupport = () => user?.role === 'support'
    const isUser = () => user?.role === 'user'

    // Permission helpers
    const canEdit = () => user?.role === 'admin' || user?.role === 'support'
    const canDelete = () => user?.role === 'admin'
    const canManageUsers = () => user?.role === 'admin'

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            login,
            register,
            logout,
            isAdmin,
            isSupport,
            isUser,
            canEdit,
            canDelete,
            canManageUsers
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
