import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/use-app-store';
import { t } from '@/lib/i18n';
import { useSessions } from '@/hooks/use-sessions';
import { useSendMessage } from '@/hooks/use-messages';
import { Send as SendIcon, Smartphone, Phone, MessageSquare, AlertCircle } from 'lucide-react';

export default function Send() {
  const lang = useAppStore((s) => s.lang);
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
      onSuccess: () => { setText(''); }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold mb-1">{t(lang, 'send.title')}</h1>
          <p className="text-muted-foreground text-sm">{t(lang, 'send.subtitle')}</p>
        </div>

        <Card>
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-muted-foreground" />
                  {t(lang, 'send.selectDevice')}
                </label>
                <select
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  required
                >
                  <option value="" disabled>{t(lang, 'send.chooseSender')}</option>
                  {connectedSessions.map((s: any) => (
                    <option key={s.sessionId} value={s.sessionId}>
                      {s.label || s.phoneNumber || s.sessionId.slice(0, 8)}
                    </option>
                  ))}
                </select>
                {connectedSessions.length === 0 && (
                  <p className="text-sm text-destructive mt-2 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {t(lang, 'send.noConnected')}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                  {t(lang, 'send.recipient')}
                </label>
                <Input
                  placeholder={t(lang, 'send.recipientPlaceholder')}
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground mt-1.5">{t(lang, 'send.recipientHint')}</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" />
                  {t(lang, 'send.message')}
                </label>
                <textarea
                  className="flex min-h-[150px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none resize-y transition-colors"
                  placeholder={t(lang, 'send.messagePlaceholder')}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                  maxLength={4096}
                />
                <div className="text-xs text-muted-foreground mt-1.5 text-end">
                  {text.length} / 4096
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-13"
                disabled={connectedSessions.length === 0 || !to || !text}
                isLoading={send.isPending}
              >
                <SendIcon className="w-4 h-4 me-2" />
                {t(lang, 'send.send')}
              </Button>

            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
