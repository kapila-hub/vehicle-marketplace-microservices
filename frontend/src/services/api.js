import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data) => api.post('/identity/api/auth/register', data),
  login: (data) => api.post('/identity/api/auth/login', data),
  getProfile: () => api.get('/identity/api/users/me'),
};

// Listings API
export const listingsAPI = {
  getAll: (params) => api.get('/listings/api/listings', { params }),
  getById: (id) => api.get(`/listings/api/listings/${id}`),
  create: (data) => api.post('/listings/api/listings', data),
  update: (id, data) => api.put(`/listings/api/listings/${id}`, data),
  delete: (id) => api.delete(`/listings/api/listings/${id}`),
};

export default api;
