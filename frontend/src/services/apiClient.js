import axios from 'axios';
import { apiLogger } from './logger';

// Create axios instance
const apiClient = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token and correlation ID
apiClient.interceptors.request.use(
  (config) => {
    // Add correlation ID
    const correlationId = sessionStorage.getItem('X-Correlation-ID') || crypto.randomUUID();
    config.headers['X-Correlation-ID'] = correlationId;
    sessionStorage.setItem('X-Correlation-ID', correlationId);

    // Add auth token if available
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // Log request in development
    apiLogger.debug(`HTTP ${config.method.toUpperCase()} ${config.url}`, {
      url: config.url,
      method: config.method,
      correlationId,
      hasAuth: !!token,
    });

    return config;
  },
  (error) => {
    apiLogger.error('Request error', error);
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors and log responses
apiClient.interceptors.response.use(
  (response) => {
    // Log successful response in development
    apiLogger.debug(`HTTP ${response.status} ${response.config.method.toUpperCase()} ${response.config.url}`, {
      status: response.status,
      url: response.config.url,
      method: response.config.method,
    });
    return response;
  },
  (error) => {
    const { config, response, message } = error;

    if (response) {
      // Server responded with error status
      apiLogger.error(
        `HTTP ${response.status} ${config?.method?.toUpperCase()} ${config?.url}`,
        error,
        {
          status: response.status,
          url: config?.url,
          method: config?.method,
          data: response.data,
        }
      );

      // Handle 401 - redirect to login
      if (response.status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    } else if (message === 'Network Error') {
      // Network error
      apiLogger.error('Network error - cannot reach server', error, {
        url: config?.url,
        timeout: config?.timeout,
      });
    } else {
      // Other errors
      apiLogger.error('API client error', error);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
