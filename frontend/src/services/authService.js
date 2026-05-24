import api from './api'

export const authService = {
  login: async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password })
    return res.data.data
  },
  register: async (email, password, name) => {
    const res = await api.post('/api/auth/register', { email, password, name })
    return res.data.data
  },
}
