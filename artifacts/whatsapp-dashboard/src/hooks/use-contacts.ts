import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export function useContacts(sessionId: string, params: { page: number; limit: number; search?: string }) {
  return useQuery({
    queryKey: ['contacts', sessionId, params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.search) queryParams.append('search', params.search);
      
      const res: any = await api.get(`/contacts/${sessionId}?${queryParams.toString()}`);
      return res.data;
    },
    enabled: !!sessionId,
  });
}

export function useSyncContacts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      return await api.post(`/contacts/${sessionId}/sync`);
    },
    onSuccess: (res: any, sessionId) => {
      toast.success('Contacts Synced', {
        description: `Synced ${res.data?.syncCount || 0} contacts (${res.data?.newContacts || 0} new).`
      });
      queryClient.invalidateQueries({ queryKey: ['contacts', sessionId] });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (contactId: string) => {
      return await api.delete(`/contacts/${contactId}`);
    },
    onSuccess: () => {
      toast.success('Contact deleted');
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}
