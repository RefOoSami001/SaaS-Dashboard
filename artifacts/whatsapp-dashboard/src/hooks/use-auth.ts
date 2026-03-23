import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAppStore } from '@/store/use-app-store';
import { useLocation } from 'wouter';
import { toast } from 'sonner';

export function useLogin() {
  const setAuth = useAppStore((state) => state.setAuth);
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async (credentials: any) => {
      return await api.post('/auth/login', credentials);
    },
    onSuccess: (data: any) => {
      setAuth(data.data.token, data.data.user);
      localStorage.setItem('whatsapp_token', data.data.token);
      localStorage.setItem('whatsapp_user', JSON.stringify(data.data.user));
      toast.success('Welcome back!');
      setLocation('/dashboard');
    },
  });
}

export function useRegister() {
  const setAuth = useAppStore((state) => state.setAuth);
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async (credentials: any) => {
      return await api.post('/auth/register', credentials);
    },
    onSuccess: (data: any) => {
      setAuth(data.data.token, data.data.user);
      localStorage.setItem('whatsapp_token', data.data.token);
      localStorage.setItem('whatsapp_user', JSON.stringify(data.data.user));
      toast.success('Account created successfully!');
      setLocation('/dashboard');
    },
  });
}
