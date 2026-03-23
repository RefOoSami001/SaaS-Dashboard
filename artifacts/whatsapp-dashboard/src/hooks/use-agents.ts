import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export function useAiAgents() {
  return useQuery({
    queryKey: ['ai-agents'],
    queryFn: async () => {
      const res: any = await api.get('/ai-agents');
      return Array.isArray(res.data) ? res.data : res.data.agents || [];
    },
    retry: false,
    refetchInterval: 10000,
  });
}

export function useAiAgent(sessionId: string) {
  return useQuery({
    queryKey: ['ai-agents', sessionId],
    queryFn: async () => {
      try {
        const res: any = await api.get(`/sessions/${sessionId}/ai-agent`);
        return res.data;
      } catch (err: any) {
        if (err?.error?.code === 'NOT_FOUND' || err?.status === 404) return null;
        throw err;
      }
    },
    enabled: !!sessionId,
    retry: false,
  });
}

export function useCreateOrUpdateAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ sessionId, data }: { sessionId: string; data: any }) => {
      return await api.put(`/sessions/${sessionId}/ai-agent`, data);
    },
    onSuccess: (_, { sessionId }) => {
      toast.success('AI Agent configured successfully');
      queryClient.invalidateQueries({ queryKey: ['ai-agents'] });
      queryClient.invalidateQueries({ queryKey: ['ai-agents', sessionId] });
    },
  });
}

export function usePatchAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ sessionId, data }: { sessionId: string; data: any }) => {
      return await api.patch(`/sessions/${sessionId}/ai-agent`, data);
    },
    onSuccess: (_, { sessionId }) => {
      toast.success('Agent updated');
      queryClient.invalidateQueries({ queryKey: ['ai-agents'] });
      queryClient.invalidateQueries({ queryKey: ['ai-agents', sessionId] });
    },
  });
}

export function useDeleteAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      return await api.delete(`/sessions/${sessionId}/ai-agent`);
    },
    onSuccess: (_, sessionId) => {
      toast.success('AI Agent disabled and deleted');
      queryClient.invalidateQueries({ queryKey: ['ai-agents'] });
      queryClient.invalidateQueries({ queryKey: ['ai-agents', sessionId] });
    },
  });
}
