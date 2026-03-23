import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/use-app-store';
import { t } from '@/lib/i18n';
import { useSessions } from '@/hooks/use-sessions';
import { useSendBulkMessages } from '@/hooks/use-messages';
import { Rocket, Users, MessageSquare, Image, Smartphone, Timer } from 'lucide-react';

export default function BulkSend() {
  const lang = useAppStore((s) => s.lang);
  const { data: sessions = [] } = useSessions();
  const sendBulk = useSendBulkMessages();

  const [sessionId, setSessionId] = useState('');
  const [recipientsText, setRecipientsText] = useState('');
  const [text, setText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [minDelay, setMinDelay] = useState('1000');
  const [maxDelay, setMaxDelay] = useState('3000');

  const connectedSessions = sessions.filter((s: any) => s.status === 'connected');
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
      onSuccess: () => { setText(''); setRecipientsText(''); }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold mb-1">{t(lang, 'bulk.title')}</h1>
          <p className="text-muted-foreground text-sm">{t(lang, 'bulk.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <div className="lg:col-span-2 space-y-5">
              <Card>
                <CardContent className="p-6 space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-muted-foreground" />
                      {t(lang, 'bulk.recipients')}
                    </label>
                    <textarea
                      className="flex min-h-[180px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none font-mono"
                      placeholder={t(lang, 'bulk.recipientsPlaceholder')}
                      value={recipientsText}
                      onChange={(e) => setRecipientsText(e.target.value)}
                      required
                    />
                    <p className="text-sm text-primary font-semibold mt-1.5">
                      {recipients.length} {t(lang, 'bulk.validNumbers')}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" />
                      {t(lang, 'bulk.messageContent')}
                    </label>
                    <textarea
                      className="flex min-h-[130px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none"
                      placeholder={t(lang, 'bulk.messagePlaceholder')}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                      <Image className="w-3.5 h-3.5 text-muted-foreground" />
                      {t(lang, 'bulk.mediaUrl')}
                    </label>
                    <Input
                      placeholder={t(lang, 'bulk.mediaUrlPlaceholder')}
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-5">
              <Card>
                <CardContent className="p-6 space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-muted-foreground" />
                      {t(lang, 'bulk.senderDevice')}
                    </label>
                    <select
                      value={sessionId}
                      onChange={(e) => setSessionId(e.target.value)}
                      required
                    >
                      <option value="" disabled>{t(lang, 'bulk.chooseDevice')}</option>
                      {connectedSessions.map((s: any) => (
                        <option key={s.sessionId} value={s.sessionId}>
                          {s.label || s.phoneNumber || s.sessionId.slice(0, 8)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-3 border-t border-border">
                    <h4 className="text-sm font-bold mb-4 flex items-center gap-1.5">
                      <Timer className="w-4 h-4 text-muted-foreground" />
                      {t(lang, 'bulk.antiBan')}
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1.5">{t(lang, 'bulk.minDelay')}</label>
                        <Input
                          type="number"
                          value={minDelay}
                          onChange={(e) => setMinDelay(e.target.value)}
                          min="0"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1.5">{t(lang, 'bulk.maxDelay')}</label>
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
                    className="w-full"
                    disabled={connectedSessions.length === 0 || recipients.length === 0 || (!text && !mediaUrl)}
                    isLoading={sendBulk.isPending}
                  >
                    <Rocket className="w-4 h-4 me-2" />
                    {t(lang, 'bulk.launch')}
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
