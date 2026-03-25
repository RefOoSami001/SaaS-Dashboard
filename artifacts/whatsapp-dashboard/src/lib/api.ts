import axios from 'axios';
import { useAppStore } from '@/store/use-app-store';
import { toast } from 'sonner';

export const API_BASE_URL = 'https://refqoquizbot.onrender.com/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor — inject JWT
api.interceptors.request.use((config) => {
  const token = useAppStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Silent error codes — these do NOT show a toast (handled by the calling hook)
const SILENT_CODES = new Set(['AGENT_NOT_FOUND', 'SESSION_NOT_FOUND']);

// Response Interceptor — unwrap { success, data } envelope & handle errors
api.interceptors.response.use(
  (response) => response.data,   // unwraps to { success: true, data: ... }
  (error) => {
    const status = error.response?.status;
    const errorData = error.response?.data?.error;
    const errorCode = errorData?.code;
    const errorMessage = errorData?.message || 'An unexpected error occurred';

    // Global 401 — log out & redirect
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
      return Promise.reject(error.response?.data || error);
    }

    // Silent codes — no toast, let the hook decide what to do
    if (SILENT_CODES.has(errorCode)) {
      return Promise.reject(error.response?.data || error);
    }

    // Named error codes with user-friendly messages
    if (errorCode === 'SESSION_OFFLINE') {
      toast.error('Session Offline', { description: 'Connect your WhatsApp session first.' });
    } else if (errorCode === 'GEMINI_KEY_REQUIRED') {
      toast.error('API Key Required', { description: 'A Gemini API key is required to create an AI agent.' });
    } else if (errorCode === 'EMAIL_IN_USE') {
      toast.error('Registration Failed', { description: 'This email is already registered.' });
    } else if (errorCode === 'INVALID_CREDENTIALS') {
      toast.error('Login Failed', { description: 'Invalid email or password.' });
    } else if (status === 429) {
      toast.error('Rate Limit Exceeded', { description: 'Too many requests — please wait a moment.' });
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
