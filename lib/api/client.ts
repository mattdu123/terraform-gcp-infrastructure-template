import axios, { AxiosInstance } from 'axios';

export const createApiClient = (): AxiosInstance => {
  const baseURL = process.env.NEXT_PUBLIC_API_URL;

  if (!baseURL) {
    console.warn('NEXT_PUBLIC_API_URL is not configured');
  }

  const client = axios.create({
    baseURL: baseURL || 'http://localhost:4000',
  });

  // Add request interceptor to dynamically include auth token
  client.interceptors.request.use(
    (config) => {
      // Get the latest token from localStorage for each request
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Add response interceptor to log errors
  client.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      console.error('API Error:', {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers,
        },
      });
      return Promise.reject(error);
    }
  );

  return client;
};

export const apiClient = createApiClient();
