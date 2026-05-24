import api from './api'

export const userService = {
  getUsers: async (search = '', page = 1, size = 10) => {
    const res = await api.get('/api/users', { params: { search, page, size } })
    return res.data.data
  },
  getUserById: async (id) => {
    const res = await api.get(`/api/users/${id}`)
    return res.data.data
  },
  createUser: async (data) => {
    const res = await api.post('/api/users', data)
    return res.data.data
  },
  updateUser: async (id, data) => {
    const res = await api.put(`/api/users/${id}`, data)
    return res.data.data
  },
  deleteUser: async (id) => {
    const res = await api.delete(`/api/users/${id}`)
    return res.data
  },
}
