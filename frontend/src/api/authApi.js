import axiosClient from './axiosClient'

export const authApi = {
  login: (email, password) =>
    axiosClient.post('/api/auth/login', { email, password }),

  signup: (email, password) =>
    axiosClient.post('/api/auth/signup', { email, password }),

  logout: () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  },
}