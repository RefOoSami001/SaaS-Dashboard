import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SessionStatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/store/use-app-store';
import { t } from '@/lib/i18n';
import { useSessions, useCreateSession, useStartSession, useStopSession, useDeleteSession, useSession } from '@/hooks/use-sessions';
import { Plus, QrCode, X, RefreshCw, Smartphone, Square, Trash2, Wifi, WifiOff, Phone } from 'lucide-react';
import { format } from 'date-fns';

function formatPhoneNumber(phone: string | undefined): string {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length > 7) {
    return '+' + cleaned.replace(/(\d{1,3})(\d{3,4})(\d{4,})/, '$1 $2 $3');
  }
  return '+' + cleaned;
}

function normalizeQrCode(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  if (raw.startsWith('data:image')) return raw;
  if (raw.startsWith('http') && (raw.includes('.png') || raw.includes('.jpg') || raw.includes('qr'))) return raw;
  return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&qzone=2&data=${encodeURIComponent(raw)}`;
}

function QRModal({ sessionId, initialQrCode, onClose }: { sessionId: string; initialQrCode?: string; onClose: () => void }) {
  const lang = useAppStore((s) => s.lang);
  const { data: session } = useSession(sessionId);
  const start = useStartSession();

  const rawQr = session?.qrCode || initialQrCode;
  const qrCodeToShow = normalizeQrCode(rawQr);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-2xl relative border border-border animate-scale-in">
        <button
          onClick={onClose}
          className="absolute top-4 end-4 p-1.5 text-muted-foreground hover:bg-muted rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold mb-1">{t(lang, 'sessions.scanQr')}</h3>
        <p className="text-sm text-muted-foreground mb-5">{t(lang, 'sessions.scanInstructions')}</p>

        <div className="bg-white p-3 rounded-2xl flex items-center justify-center aspect-square mb-4 shadow-inner">
          {session?.status === 'connected' ? (
            <div className="flex flex-col items-center text-slate-700">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                <Smartphone className="w-8 h-8" />
              </div>
              <p className="font-bold text-center text-emerald-700">{t(lang, 'sessions.successConnected')}</p>
            </div>
          ) : qrCodeToShow ? (
            <img src={qrCodeToShow} alt="WhatsApp QR Code" className="w-full h-full object-contain rounded-lg" />
          ) : start.isPending || session?.status === 'connecting' ? (
            <div className="flex flex-col items-center text-slate-400 gap-3">
              <RefreshCw className="w-10 h-10 animate-spin text-primary" />
              <p className="font-medium text-sm text-center">{t(lang, 'sessions.generatingQr')}</p>
            </div>
          ) : (
            <div className="text-center text-slate-400">
              <QrCode className="w-14 h-14 mx-auto mb-2 opacity-20" />
              <p className="text-sm">Click below to generate</p>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          {!qrCodeToShow && session?.status !== 'connected' && (
            <Button
              onClick={() => {
                start.mutate(sessionId, {
                  onSuccess: (res: any) => {
                    const qr = res?.data?.qrCode;
                    if (qr) window.dispatchEvent(new CustomEvent('qr-update', { detail: { sessionId, qr } }));
                  }
                });
              }}
              isLoading={start.isPending}
              className="flex-1"
            >
              <QrCode className="w-4 h-4 me-2" />
              {t(lang, 'sessions.generateQr')}
            </Button>
          )}
          {session?.status === 'connected' && (
            <Button onClick={onClose} variant="secondary" className="flex-1">
              {t(lang, 'sessions.done')}
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            {t(lang, 'common.cancel')}
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'connected') return <Wifi className="w-5 h-5" />;
  if (status === 'connecting' || status === 'qr_pending') return <RefreshCw className="w-5 h-5 animate-spin" />;
  return <WifiOff className="w-5 h-5" />;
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
      onSuccess: () => { setNewLabel(''); setIsCreating(false); }
    });
  };

  const handleConnectClick = (sessionId: string) => {
    setActiveQrSession(sessionId);
    setActiveQrCode(undefined);
    start.mutate(sessionId, {
      onSuccess: (res: any) => {
        const qr = res?.data?.qrCode;
        if (qr) setActiveQrCode(qr);
      }
    });
  };

  return (
    <AppLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">{t(lang, 'sessions.title')}</h1>
          <p className="text-muted-foreground text-sm">{t(lang, 'sessions.subtitle')}</p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {t(lang, 'sessions.addDevice')}
        </Button>
      </div>

      {isCreating && (
        <Card className="mb-6 border-primary/40 shadow-lg shadow-primary/10 stagger-1">
          <CardContent className="p-5">
            <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2">{t(lang, 'sessions.deviceLabel')}</label>
                <Input
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder={t(lang, 'sessions.labelPlaceholder')}
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" isLoading={create.isPending}>{t(lang, 'common.save')}</Button>
                <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>{t(lang, 'common.cancel')}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => <Card key={i} className="h-52 animate-pulse bg-card/50" />)}
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-24 border-2 border-dashed border-border rounded-3xl stagger-1">
          <div className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-5">
            <Smartphone className="w-10 h-10 text-muted-foreground/40" />
          </div>
          <h3 className="text-xl font-bold mb-2">{t(lang, 'sessions.noSessions')}</h3>
          <p className="text-muted-foreground mb-6 text-sm max-w-xs mx-auto">{t(lang, 'sessions.noSessionsDesc')}</p>
          <Button onClick={() => setIsCreating(true)} className="gap-2">
            <Plus className="w-4 h-4" /> {t(lang, 'sessions.addFirst')}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {sessions.map((session: any, idx: number) => {
            const isConnected = session.status === 'connected';
            const isPending = session.status === 'connecting' || session.status === 'qr_pending';
            const hasPhone = !!session.phoneNumber;

            return (
              <div
                key={session.sessionId}
                className="animate-fade-in"
                style={{ animationDelay: `${idx * 60}ms`, animationFillMode: 'both' }}
              >
                <Card className={`flex flex-col overflow-hidden card-hover border-[1.5px] ${
                  isConnected ? 'border-primary/30 shadow-md shadow-primary/8' :
                  isPending ? 'border-yellow-500/30' : 'border-border'
                }`}>
                  {/* Top colored strip */}
                  <div className={`h-1 w-full ${
                    isConnected ? 'bg-gradient-to-r from-primary to-emerald-400' :
                    isPending ? 'bg-gradient-to-r from-yellow-400 to-amber-400' :
                    'bg-border'
                  }`} />

                  <CardContent className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                          isConnected ? 'bg-primary/10 text-primary' :
                          isPending ? 'bg-yellow-500/10 text-yellow-500' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          <StatusIcon status={session.status} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-base leading-tight truncate">
                            {session.label || 'Unnamed Device'}
                          </h3>
                          {hasPhone ? (
                            <div className="flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3 text-muted-foreground shrink-0" />
                              <span className="text-xs text-muted-foreground font-medium font-mono">
                                {formatPhoneNumber(session.phoneNumber)}
                              </span>
                            </div>
                          ) : (
                            <p className="text-xs text-muted-foreground font-mono mt-0.5 opacity-60">
                              {session.sessionId.slice(0, 14)}…
                            </p>
                          )}
                        </div>
                      </div>
                      <SessionStatusBadge status={session.status} />
                    </div>

                    <div className="text-xs text-muted-foreground/60 mt-auto mb-4">
                      Created {format(new Date(session.createdAt), 'MMM d, yyyy')}
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-border/60">
                      {session.status === 'disconnected' || session.status === 'error' ? (
                        <Button
                          size="sm"
                          className="flex-1 h-9 gap-1.5"
                          onClick={() => handleConnectClick(session.sessionId)}
                          isLoading={start.isPending}
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          {t(lang, 'sessions.connect')}
                        </Button>
                      ) : isPending ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          className="flex-1 h-9 gap-1.5 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-500/20 border-0"
                          onClick={() => setActiveQrSession(session.sessionId)}
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          {t(lang, 'sessions.showQr')}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 h-9 gap-1.5 hover:bg-destructive/8 hover:text-destructive hover:border-destructive/30"
                          onClick={() => stop.mutate(session.sessionId)}
                          isLoading={stop.isPending}
                        >
                          <Square className="w-3 h-3 fill-current" />
                          {t(lang, 'sessions.stop')}
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        className="h-9 w-9 p-0 shrink-0 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                        onClick={() => {
                          if (confirm(t(lang, 'sessions.deleteConfirm'))) {
                            remove.mutate(session.sessionId);
                          }
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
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
