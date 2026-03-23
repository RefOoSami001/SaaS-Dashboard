import axios from 'axios';
import { useAppStore } from '@/store/use-app-store';
import { toast } from 'sonner';

export const API_BASE_URL = 'https://refqoquizbot.onrender.com';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
api.interceptors.request.use((config) => {
  const token = useAppStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const errorData = error.response?.data?.error;
    const errorCode = errorData?.code;
    const errorMessage = errorData?.message || 'An unexpected error occurred';

    // Global 401 Handler
    if (status === 401) {
      const hadToken = !!useAppStore.getState().token;
      useAppStore.getState().logout();
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        if (hadToken) {
          toast.error('Session expired', { description: 'Please log in again.' });
        }
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    // Specific Error Formatting
    if (status === 429) {
      toast.error('Rate Limit Exceeded', { description: 'Too many requests, wait 60 seconds.' });
    } else if (errorCode === 'SESSION_NOT_CONNECTED') {
      toast.error('Session Disconnected', { description: 'Session must be connected first.' });
    } else if (errorCode === 'SESSION_ALREADY_CONNECTING') {
      toast.error('Action In Progress', { description: 'Session is already connecting.' });
    } else if (errorCode === 'EMAIL_IN_USE') {
      toast.error('Registration Failed', { description: 'This email is already registered.' });
    } else if (errorCode === 'INVALID_PHONE_NUMBER') {
      toast.error('Invalid Input', { description: 'Invalid phone number format.' });
    } else if (status >= 500) {
      toast.error('Server Error', { description: 'Something went wrong on our end. Please try again.' });
    } else if (error.response) {
      toast.error('Error', { description: errorMessage });
    } else {
      toast.error('Network Error', { description: 'Could not connect to the server.' });
    }

    return Promise.reject(error.response?.data || error);
  }
);
