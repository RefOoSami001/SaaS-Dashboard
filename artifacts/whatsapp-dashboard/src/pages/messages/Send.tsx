import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useSessions } from '@/hooks/use-sessions';
import { useSendMessage } from '@/hooks/use-messages';
import { Send as SendIcon } from 'lucide-react';

export default function Send() {
  const { data: sessions = [] } = useSessions();
  const send = useSendMessage();

  const [sessionId, setSessionId] = useState('');
  const [to, setTo] = useState('');
  const [text, setText] = useState('');

  const connectedSessions = sessions.filter((s: any) => s.status === 'connected');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId) return;
    send.mutate({ sessionId, data: { to, text } }, {
      onSuccess: () => {
        setText('');
      }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold mb-2">Send Message</h1>
          <p className="text-muted-foreground">Send a direct message to any WhatsApp number.</p>
        </div>

        <Card>
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div>
                <label className="block text-sm font-medium mb-2 ml-1">Select Sender Device</label>
                <select 
                  className="flex h-12 w-full rounded-xl border border-border bg-background/50 px-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  required
                >
                  <option value="" disabled>Choose a connected session...</option>
                  {connectedSessions.map((s: any) => (
                    <option key={s.sessionId} value={s.sessionId}>
                      {s.label || s.phoneNumber || s.sessionId.slice(0,8)}
                    </option>
                  ))}
                </select>
                {connectedSessions.length === 0 && (
                  <p className="text-sm text-destructive mt-2 ml-1">No connected sessions available.</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 ml-1">Recipient Number</label>
                <Input 
                  placeholder="+1234567890" 
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground mt-2 ml-1">Include country code with + prefix.</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 ml-1">Message</label>
                <textarea 
                  className="flex min-h-[150px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none resize-y"
                  placeholder="Type your message here..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                  maxLength={4096}
                />
                <div className="text-xs text-muted-foreground mt-2 ml-1 text-right">
                  {text.length} / 4096
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14" 
                disabled={connectedSessions.length === 0 || !to || !text}
                isLoading={send.isPending}
              >
                <SendIcon className="w-5 h-5 mr-2" />
                Send Message
              </Button>

            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
