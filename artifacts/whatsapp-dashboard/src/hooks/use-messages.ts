import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export function useSendMessage() {
  return useMutation({
    mutationFn: async ({ sessionId, data }: { sessionId: string; data: { to: string; text: string } }) => {
      return await api.post(`/sessions/${sessionId}/send`, data);
    },
    onSuccess: () => {
      toast.success('Message sent successfully');
    },
  });
}

export function useSendBulkMessages() {
  return useMutation({
    mutationFn: async ({ sessionId, data }: { sessionId: string; data: any }) => {
      return await api.post(`/sessions/${sessionId}/send-bulk`, data);
    },
    onSuccess: (res: any) => {
      toast.success('Bulk messages queued', {
        description: `Estimated completion: ${res.data?.estimatedCompletionTime || 'Soon'}`
      });
    },
  });
}
