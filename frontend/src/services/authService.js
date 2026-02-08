import api from './api'

export const authService = {
    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password })
        return response.data
    },

    register: async (name, email, password, role = 'support') => {
        const response = await api.post('/auth/register', { name, email, password, role })
        return response.data
    },

    getMe: async () => {
        const response = await api.get('/auth/me')
        return response.data
    },

    logout: async () => {
        const response = await api.post('/auth/logout')
        return response.data
    },

    updateProfile: async (data) => {
        const response = await api.put('/auth/updateprofile', data)
        return response.data
    },

    updatePassword: async (currentPassword, newPassword) => {
        const response = await api.put('/auth/updatepassword', { currentPassword, newPassword })
        return response.data
    }
}
