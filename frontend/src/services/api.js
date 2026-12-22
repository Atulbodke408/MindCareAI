import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  getNotifications: () => api.get('/auth/notifications'),
  markNotificationRead: (id) => api.put(`/auth/notifications/${id}/read`),
}

export const predictionAPI = {
  predict: (formData) => api.post('/predictions/predict', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  }),
  getHistory: (params) => api.get('/predictions/history', { params }),
  getById: (id) => api.get(`/predictions/${id}`),
  addNote: (data) => api.post('/predictions/notes', data),
  getStats: () => api.get('/predictions/stats/summary'),
}

export const patientAPI = {
  create: (data) => api.post('/patients/', data),
  getAll: (params) => api.get('/patients/', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
  getPredictions: (id) => api.get(`/patients/${id}/predictions`),
}

export const reportAPI = {
  generate: (data) => api.post('/reports/generate', data, { responseType: 'blob' }),
  getAll: () => api.get('/reports/'),
}

export const chatbotAPI = {
  chat: (data) => api.post('/chatbot/chat', data),
}

export const hospitalAPI = {
  getNearby: (params) => api.get('/hospitals/nearby', { params }),
}

export const userAPI = {
  getAll: () => api.get('/users/'),
  getDoctors: () => api.get('/users/doctors'),
  toggleStatus: (id) => api.put(`/users/${id}/toggle-status`),
  delete: (id) => api.delete(`/users/${id}`),
}

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
}

export default api
