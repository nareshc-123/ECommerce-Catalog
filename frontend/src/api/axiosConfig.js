import axios from 'axios';

const api = axios.create({
    // ⚠️ Do NOT set baseURL to 'http://localhost:9090' here if using Vite Proxy.
    // Leave it empty, or set it to '/' so it uses the current origin (localhost:5173)
    // which Vite will then forward to 9090.
    baseURL: '/', 
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;