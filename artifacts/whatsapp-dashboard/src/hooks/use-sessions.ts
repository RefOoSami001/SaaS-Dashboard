import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: async () => {
      // res = { success: true, data: [...] }
      const res: any = await api.get('/sessions');
      return Array.isArray(res.data) ? res.data : [];
    },
    retry: false,
    refetchInterval: 8000,
  });
}

export function useSession(sessionId: string) {
  return useQuery({
    queryKey: ['sessions', sessionId],
    queryFn: async () => {
      // res = { success: true, data: { sessionId, status, ... } }
      const res: any = await api.get(`/sessions/${sessionId}`);
      return res.data ?? null;
    },
    enabled: !!sessionId,
    refetchInterval: (query) => {
      const status = (query.state.data as any)?.status;
      if (status === 'qr_pending' || status === 'connecting') return 3000;
      return 5000;
    },
  });
}

export function useCreateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { label?: string }) => {
      // res = { success: true, data: { sessionId, status, ... } }
      return await api.post('/sessions', data);
    },
    onSuccess: () => {
      toast.success('Session created');
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}

export function useStartSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      // res = { success: true, data: { session: {...}, qrCode: "..." } }
      return await api.post(`/sessions/${sessionId}/start`);
    },
    onSuccess: (_, sessionId) => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['sessions', sessionId] });
    },
  });
}

export function useStopSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      return await api.post(`/sessions/${sessionId}/stop`);
    },
    onSuccess: (_, sessionId) => {
      toast.success('Session stopped');
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['sessions', sessionId] });
    },
  });
}

export function useDeleteSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      return await api.delete(`/sessions/${sessionId}`);
    },
    onSuccess: () => {
      toast.success('Session deleted');
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}
