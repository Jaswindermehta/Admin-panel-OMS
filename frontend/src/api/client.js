import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Centralized error interceptor mapping
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorDetails = {
      message: error.response?.data?.detail || 'An unexpected error occurred.',
      status: error.response?.status || 500,
      originalError: error,
    };
    return Promise.reject(errorDetails);
  }
);

export default apiClient;
export { API_BASE_URL };
