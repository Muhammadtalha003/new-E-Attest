import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

// Credentials API
export const credentialsAPI = {
  // University endpoints
  getAll: (params) => api.get('/university/credentials', { params }),
  getById: (id) => api.get(`/university/credentials/${id}`),
  create: (data) => api.post('/university/credentials', data),
  submit: (id) => api.post(`/university/credentials/${id}/submit`),
  getStats: () => api.get('/university/stats'),
  
  // Student search
  searchStudent: (registrationNumber) => 
    api.get(`/university/students/search?registrationNumber=${registrationNumber}`),
};

// HEC API
export const hecAPI = {
  getPending: (params) => api.get('/hec/pending', { params }),
  getCredential: (id) => api.get(`/hec/credentials/${id}`),
  approve: (id, data) => api.post(`/hec/credentials/${id}/approve`, data),
  reject: (id, data) => api.post(`/hec/credentials/${id}/reject`, data),
  revoke: (id, data) => api.post(`/hec/credentials/${id}/revoke`, data),
  getStats: () => api.get('/hec/stats'),
  getAllCredentials: (params) => api.get('/hec/credentials', { params }),
  getRevocations: (params) => api.get('/hec/revocations', { params }),
};

// Student API
export const studentAPI = {
  getCredentials: () => api.get('/student/credentials'),
  getCredential: (id) => api.get(`/student/credentials/${id}`),
  getVerificationRequests: () => api.get('/student/verification-requests'),
  generateShareLink: (id, data) => api.post(`/student/credentials/${id}/share`, data),
  getStats: () => api.get('/student/stats'),
};

// Verification API (Public)
export const verificationAPI = {
  verify: (code) => api.get(`/verify/${code}`),
  verifyHash: (hash) => api.post('/verify/hash', { hash }),
  submitRequest: (data) => api.post('/verify/request', data),
};

// Admin API
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  createUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  
  getOrganizations: (params) => api.get('/admin/organizations', { params }),
  getOrganization: (id) => api.get(`/admin/organizations/${id}`),
  createOrganization: (data) => api.post('/admin/organizations', data),
  updateOrganization: (id, data) => api.put(`/admin/organizations/${id}`, data),
  
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  getStats: () => api.get('/admin/stats'),
};
