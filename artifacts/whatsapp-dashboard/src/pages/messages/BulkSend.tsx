import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useSessions } from '@/hooks/use-sessions';
import { useSendBulkMessages } from '@/hooks/use-messages';
import { Rocket } from 'lucide-react';

export default function BulkSend() {
  const { data: sessions = [] } = useSessions();
  const sendBulk = useSendBulkMessages();

  const [sessionId, setSessionId] = useState('');
  const [recipientsText, setRecipientsText] = useState('');
  const [text, setText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [minDelay, setMinDelay] = useState('1000');
  const [maxDelay, setMaxDelay] = useState('3000');

  const connectedSessions = sessions.filter((s: any) => s.status === 'connected');
  
  // Parse recipients
  const recipients = recipientsText.split('\n').map(r => r.trim()).filter(r => r.length > 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId || recipients.length === 0) return;
    
    sendBulk.mutate({ 
      sessionId, 
      data: { 
        recipients, 
        text: text || undefined,
        mediaUrl: mediaUrl || undefined,
        minDelayMs: parseInt(minDelay),
        maxDelayMs: parseInt(maxDelay)
      } 
    }, {
      onSuccess: () => {
        setText('');
        setRecipientsText('');
      }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold mb-2">Bulk Messaging</h1>
          <p className="text-muted-foreground">Send campaigns to multiple contacts with intelligent delays.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 ml-1">Recipients (One per line)</label>
                    <textarea 
                      className="flex min-h-[200px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none font-mono"
                      placeholder="+1234567890&#10;+0987654321"
                      value={recipientsText}
                      onChange={(e) => setRecipientsText(e.target.value)}
                      required
                    />
                    <p className="text-sm text-primary font-medium mt-2 ml-1">
                      {recipients.length} valid numbers detected
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 ml-1">Message Content</label>
                    <textarea 
                      className="flex min-h-[150px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none"
                      placeholder="Your campaign message..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 ml-1">Media URL (Optional)</label>
                    <Input 
                      placeholder="https://example.com/image.jpg" 
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 ml-1">Sender Device</label>
                    <select 
                      className="flex h-12 w-full rounded-xl border border-border bg-background/50 px-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
                      value={sessionId}
                      onChange={(e) => setSessionId(e.target.value)}
                      required
                    >
                      <option value="" disabled>Choose device...</option>
                      {connectedSessions.map((s: any) => (
                        <option key={s.sessionId} value={s.sessionId}>
                          {s.label || s.phoneNumber || s.sessionId.slice(0,8)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <h4 className="font-semibold mb-4">Anti-Ban Delays</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">Min Delay (ms)</label>
                        <Input 
                          type="number" 
                          value={minDelay}
                          onChange={(e) => setMinDelay(e.target.value)}
                          min="0"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">Max Delay (ms)</label>
                        <Input 
                          type="number" 
                          value={maxDelay}
                          onChange={(e) => setMaxDelay(e.target.value)}
                          min="0"
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 mt-4" 
                    disabled={connectedSessions.length === 0 || recipients.length === 0 || (!text && !mediaUrl)}
                    isLoading={sendBulk.isPending}
                  >
                    <Rocket className="w-5 h-5 mr-2" />
                    Launch Campaign
                  </Button>
                </CardContent>
              </Card>
            </div>

          </div>
        </form>
      </div>
    </AppLayout>
  );
}
