import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SessionStatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/store/use-app-store';
import { t } from '@/lib/i18n';
import { useSessions, useCreateSession, useStartSession, useStopSession, useDeleteSession, useSession } from '@/hooks/use-sessions';
import { Plus, QrCode, X, RefreshCw, Smartphone, Square, Trash2, Wifi, WifiOff, Calendar } from 'lucide-react';
import { format } from 'date-fns';

function normalizeQrCode(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  // If it's already a full image URL or data URI, use directly
  if (raw.startsWith('data:image')) return raw;
  if (raw.startsWith('http') && (raw.includes('.png') || raw.includes('.jpg') || raw.includes('qr'))) return raw;
  // Otherwise treat it as QR code data — generate the image via qrserver.com
  return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&qzone=2&data=${encodeURIComponent(raw)}`;
}

function QRModal({ sessionId, initialQrCode, onClose }: { sessionId: string; initialQrCode?: string; onClose: () => void }) {
  const lang = useAppStore((s) => s.lang);
  const { data: session } = useSession(sessionId);
  const start = useStartSession();

  const rawQr = session?.qrCode || initialQrCode;
  const qrCodeToShow = normalizeQrCode(rawQr);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-2xl relative border border-border animate-slide-up">
        <button onClick={onClose} className="absolute top-4 end-4 p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-display font-bold mb-5 text-center">{t(lang, 'sessions.scanQr')}</h3>

        <div className="bg-white p-3 rounded-2xl flex items-center justify-center aspect-square mb-4 shadow-inner">
          {session?.status === 'connected' ? (
            <div className="flex flex-col items-center text-slate-800">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                <Smartphone className="w-8 h-8" />
              </div>
              <p className="font-semibold text-center text-emerald-700">{t(lang, 'sessions.successConnected')}</p>
            </div>
          ) : qrCodeToShow ? (
            <img src={qrCodeToShow} alt="WhatsApp QR Code" className="w-full h-full object-contain" />
          ) : start.isPending || session?.status === 'connecting' ? (
            <div className="flex flex-col items-center text-slate-500">
              <RefreshCw className="w-10 h-10 animate-spin mb-3 text-primary" />
              <p className="font-medium text-center text-sm">{t(lang, 'sessions.generatingQr')}</p>
            </div>
          ) : (
            <div className="text-center text-slate-400">
              <QrCode className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Click below to generate</p>
            </div>
          )}
        </div>

        {qrCodeToShow && session?.status !== 'connected' && (
          <p className="text-center text-xs text-muted-foreground mb-4 px-2 leading-relaxed">
            {t(lang, 'sessions.scanInstructions')}
          </p>
        )}

        <div className="flex gap-2">
          {!qrCodeToShow && session?.status !== 'connected' && (
            <Button onClick={() => start.mutate(sessionId)} isLoading={start.isPending} className="flex-1">
              <QrCode className="w-4 h-4 me-2" />
              {t(lang, 'sessions.generateQr')}
            </Button>
          )}
          {session?.status === 'connected' && (
            <Button onClick={onClose} variant="secondary" className="flex-1">
              {t(lang, 'sessions.done')}
            </Button>
          )}
          <Button variant="outline" onClick={onClose} className={session?.status === 'connected' ? 'hidden' : ''}>
            {t(lang, 'common.cancel')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Sessions() {
  const lang = useAppStore((s) => s.lang);
  const { data: sessions = [], isLoading } = useSessions();
  const create = useCreateSession();
  const start = useStartSession();
  const stop = useStopSession();
  const remove = useDeleteSession();

  const [newLabel, setNewLabel] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [activeQrSession, setActiveQrSession] = useState<string | null>(null);
  const [activeQrCode, setActiveQrCode] = useState<string | undefined>(undefined);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ label: newLabel }, {
      onSuccess: () => {
        setNewLabel('');
        setIsCreating(false);
      }
    });
  };

  return (
    <AppLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold mb-1">{t(lang, 'sessions.title')}</h1>
          <p className="text-muted-foreground text-sm">{t(lang, 'sessions.subtitle')}</p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="w-4 h-4 me-2" />
          {t(lang, 'sessions.addDevice')}
        </Button>
      </div>

      {isCreating && (
        <Card className="mb-8 border-primary/40 shadow-primary/10 shadow-xl">
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2">{t(lang, 'sessions.deviceLabel')}</label>
                <Input
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder={t(lang, 'sessions.labelPlaceholder')}
                  autoFocus
                />
              </div>
              <Button type="submit" isLoading={create.isPending}>{t(lang, 'common.save')}</Button>
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>{t(lang, 'common.cancel')}</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => <Card key={i} className="h-52 animate-pulse bg-card/50" />)}
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-24 border-2 border-dashed border-border rounded-3xl">
          <Smartphone className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-30" />
          <h3 className="text-xl font-bold mb-2">{t(lang, 'sessions.noSessions')}</h3>
          <p className="text-muted-foreground mb-6 text-sm">{t(lang, 'sessions.noSessionsDesc')}</p>
          <Button onClick={() => setIsCreating(true)}>{t(lang, 'sessions.addFirst')}</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {sessions.map((session: any) => (
            <Card key={session.sessionId} className={`flex flex-col transition-all duration-300 ${session.status === 'connected' ? 'border-primary/30' : ''}`}>
              <CardContent className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      session.status === 'connected' ? 'bg-primary/10 text-primary' :
                      session.status === 'connecting' || session.status === 'qr_pending' ? 'bg-yellow-500/10 text-yellow-500' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {session.status === 'connected' ? <Wifi className="w-5 h-5" /> :
                       session.status === 'connecting' || session.status === 'qr_pending' ? <RefreshCw className="w-5 h-5 animate-spin" /> :
                       <WifiOff className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-base leading-tight">{session.label || session.phoneNumber || 'Unnamed Device'}</h3>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">{session.sessionId.slice(0, 12)}…</p>
                    </div>
                  </div>
                  <SessionStatusBadge status={session.status} />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-5 mt-auto">
                  <Calendar className="w-3.5 h-3.5" />
                  {t(lang, 'sessions.created')}: {format(new Date(session.createdAt), 'MMM d, yyyy')}
                </div>

                <div className="flex gap-2 pt-4 border-t border-border">
                  {session.status === 'disconnected' || session.status === 'error' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1 h-9 bg-primary/10 text-primary hover:bg-primary/20 border-0"
                      onClick={() => {
                        setActiveQrSession(session.sessionId);
                        setActiveQrCode(undefined);
                        start.mutate(session.sessionId, {
                          onSuccess: (res: any) => {
                            const qr = res?.data?.qrCode || res?.qrCode;
                            if (qr) setActiveQrCode(qr);
                          }
                        });
                      }}
                    >
                      <QrCode className="w-4 h-4 me-1.5" /> {t(lang, 'sessions.connect')}
                    </Button>
                  ) : session.status === 'connecting' || session.status === 'qr_pending' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1 h-9 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-500/20 border-0"
                      onClick={() => setActiveQrSession(session.sessionId)}
                    >
                      <QrCode className="w-4 h-4 me-1.5" /> {t(lang, 'sessions.showQr')}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-9"
                      onClick={() => stop.mutate(session.sessionId)}
                      isLoading={stop.isPending}
                    >
                      <Square className="w-3.5 h-3.5 me-1.5 text-destructive fill-destructive" /> {t(lang, 'sessions.stop')}
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 w-9 p-0 shrink-0 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this session permanently?')) {
                        remove.mutate(session.sessionId);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeQrSession && (
        <QRModal
          sessionId={activeQrSession}
          initialQrCode={activeQrCode}
          onClose={() => { setActiveQrSession(null); setActiveQrCode(undefined); }}
        />
      )}
    </AppLayout>
  );
}
