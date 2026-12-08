import axios from 'axios';

// Read base URL from Vite env variable and ensure /api/v1 suffix
const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const trimmedUrl = rawUrl.replace(/\/+$/, '');
const baseURL = trimmedUrl.endsWith('/api/v1') ? trimmedUrl : `${trimmedUrl}/api/v1`;

const api = axios.create({
  baseURL,
});

export default api;
