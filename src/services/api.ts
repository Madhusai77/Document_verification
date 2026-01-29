import axios from 'axios';

// Use Vite environment variables with a fallback to window.location detection
const envUrl = import.meta.env.VITE_API_URL;
const isProduction = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';

export const API_BASE_URL = envUrl || (isProduction
    ? 'https://teamsubash.com/api'
    : 'http://localhost:3000/api');

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Enable cross-origin cookies if needed
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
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

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    login: async (email: string, password: string) => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    },
};

// Admin API
export const adminAPI = {
    createUser: async (data: {
        name: string;
        email: string;
        password: string;
        role: 'letters' | 'contracts' | 'department';
    }) => {
        const response = await api.post('/admin/create-user', data);
        return response.data;
    },

    getUsers: async () => {
        const response = await api.get('/admin/users');
        return response.data;
    },

    getUserById: async (id: string) => {
        const response = await api.get(`/admin/users/${id}`);
        return response.data;
    },

    updateUser: async (
        id: string,
        data: {
            name?: string;
            email?: string;
            password?: string;
            isActive?: boolean;
        }
    ) => {
        const response = await api.put(`/admin/users/${id}`, data);
        return response.data;
    },

    approveRejectDocument: async (data: {
        documentId: string;
        action: 'approved' | 'rejected';
        adminNote?: string;
    }) => {
        const response = await api.post('/admin/approve-reject', data);
        return response.data;
    },
};

// Document API
export const documentAPI = {
    upload: async (formData: FormData) => {
        const response = await api.post('/document/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getAll: async () => {
        const response = await api.get('/document');
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get(`/document/${id}`);
        return response.data;
    },

    update: async (id: string, data: { title?: string; uploaderNote?: string }) => {
        const response = await api.put(`/document/${id}`, data);
        return response.data;
    },

    download: async (filePath: string) => {
        const response = await api.get(`/document/download?path=${encodeURIComponent(filePath)}`, {
            responseType: 'blob',
        });
        return response.data;
    },
};

export default api;
