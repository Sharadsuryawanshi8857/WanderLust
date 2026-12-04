import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'wanderlust_token';

/**
 * Shared Axios instance for all Wanderlust REST API calls.
 * Defaults to Vite's /api/v1 proxy in development if VITE_API_BASE_URL is not set.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('wanderlust:unauthorized'));
    }

    const isProxyOrNetworkFailure =
      !error.response ||
      (status >= 500 &&
        typeof error.response?.data !== 'object' &&
        !error.response?.data?.message);

    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please try again.'
        : isProxyOrNetworkFailure
        ? 'Cannot reach the Wanderlust server. Make sure the backend is running on port 5000.'
        : 'Something went wrong. Please try again.');

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.errors = error.response?.data?.errors || [];
    return Promise.reject(normalizedError);
  }
);

export default api;
