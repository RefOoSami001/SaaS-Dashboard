import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

// List all agents for the user — used only for counting on Dashboard
export function useAiAgents() {
  return useQuery({
    queryKey: ['ai-agents-list'],
    queryFn: async () => {
      const res: any = await api.get('/ai-agents');
      // res = { success: true, data: [...] }
      return Array.isArray(res.data) ? res.data : [];
    },
    retry: false,
    refetchInterval: 15000,
  });
}

export function useAiAgent(sessionId: string) {
  return useQuery({
    queryKey: ['ai-agents', sessionId],
    queryFn: async () => {
      try {
        const res: any = await api.get(`/sessions/${sessionId}/ai-agent`);
        // res = { success: true, data: { agentId, memoryMessageLimit, ... } }
        return res.data ?? null;
      } catch (err: any) {
        // AGENT_NOT_FOUND or SESSION_NOT_FOUND → no agent configured, return null silently
        const code = err?.error?.code;
        if (code === 'AGENT_NOT_FOUND' || code === 'SESSION_NOT_FOUND') return null;
        throw err;
      }
    },
    enabled: !!sessionId,
    retry: false,
    refetchInterval: 15000,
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
      toast.success('Agent updated successfully');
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
      toast.success('AI Agent removed');
      queryClient.invalidateQueries({ queryKey: ['ai-agents', sessionId] });
    },
  });
}
