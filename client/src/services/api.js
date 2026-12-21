import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const AUTH_SKIP_401_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/google',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/me',
];

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cf_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isPublicAuthAttempt = AUTH_SKIP_401_PATHS.some((path) => url.includes(path));

    if (status === 401 && !isPublicAuthAttempt && localStorage.getItem('cf_token')) {
      window.dispatchEvent(new CustomEvent('cf:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export default api;
