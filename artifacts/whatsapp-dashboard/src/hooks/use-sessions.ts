import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: async () => {
      const res: any = await api.get('/sessions');
      // Normalize response if it's an array or object
      return Array.isArray(res.data) ? res.data : res.data.sessions || [];
    },
    retry: false,
  });
}

export function useSession(sessionId: string) {
  return useQuery({
    queryKey: ['sessions', sessionId],
    queryFn: async () => {
      const res: any = await api.get(`/sessions/${sessionId}`);
      return res.data;
    },
    enabled: !!sessionId,
    // Poll every 3 seconds if connecting or qr_pending
    refetchInterval: (query) => {
      const status = (query.state.data as any)?.status;
      return (status === 'qr_pending' || status === 'connecting') ? 3000 : false;
    },
  });
}

export function useCreateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { label?: string }) => {
      return await api.post('/sessions', data);
    },
    onSuccess: () => {
      toast.success('Session created successfully');
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}

export function useStartSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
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
      toast.success('Session deleted permanently');
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}
