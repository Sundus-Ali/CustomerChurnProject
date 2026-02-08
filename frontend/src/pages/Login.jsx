import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoginForm from '../components/LoginForm'
import { FileText } from 'lucide-react'

const Login = () => {
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)
    const [isRegister, setIsRegister] = useState(false)
    const { login, register } = useAuth()
    const navigate = useNavigate()

    const handleLogin = async (email, password, rememberMe) => {
        try {
            setError('')
            setLoading(true)
            await login(email, password)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async (name, email, password) => {
        try {
            setError('')
            setLoading(true)
            // Register new users with 'user' role (limited access)
            await register(name, email, password, 'user')
            setSuccess('Account created successfully! Redirecting...')
            setTimeout(() => {
                navigate('/dashboard')
            }, 1000)
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const toggleMode = () => {
        setIsRegister(!isRegister)
        setError('')
        setSuccess('')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
            {/* Decorative Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-to-br from-blue-100 to-transparent rounded-full opacity-50"></div>
                <div className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 bg-gradient-to-tr from-blue-50 to-transparent rounded-full opacity-50"></div>
            </div>

            <div className="w-full max-w-md relative">
                {/* Logo & Title */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4 shadow-lg shadow-primary-600/30">
                        <FileText className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Telco Churn Portal</h1>
                    <p className="text-gray-500 mt-1">Management & Prediction Dashboard</p>
                </div>

                {/* Login/Register Card */}
                <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 p-8">
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">
                            {isRegister ? 'Create Account' : 'Welcome Back'}
                        </h2>
                        <p className="text-gray-500 text-sm mt-1">
                            {isRegister
                                ? 'Fill in the details to create your account.'
                                : 'Please enter your details to sign in.'}
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-600 text-sm">{error}</p>
                        </div>
                    )}

                    {/* Success Message */}
                    {success && (
                        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                            <p className="text-green-600 text-sm">{success}</p>
                        </div>
                    )}

                    <LoginForm
                        onSubmit={isRegister ? handleRegister : handleLogin}
                        loading={loading}
                        isRegister={isRegister}
                    />
                </div>

                {/* Toggle Login/Register */}
                <div className="text-center mt-6">
                    <p className="text-gray-500 text-sm">
                        {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
                        <button
                            onClick={toggleMode}
                            className="text-primary-600 font-medium hover:text-primary-700"
                        >
                            {isRegister ? 'Sign In' : 'Create Account'}
                        </button>
                    </p>
                </div>

                {/* Footer */}
                <div className="text-center mt-4">
                    <div className="flex items-center justify-center gap-4 text-sm text-gray-400">
                        <span>Privacy Policy</span>
                        <span>•</span>
                        <span>Terms of Service</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login
