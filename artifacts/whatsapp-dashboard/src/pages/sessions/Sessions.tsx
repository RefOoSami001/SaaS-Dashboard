import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SessionStatusBadge } from '@/components/ui/StatusBadge';
import { useSessions, useCreateSession, useStartSession, useStopSession, useDeleteSession, useSession } from '@/hooks/use-sessions';
import { Plus, Play, Square, Trash2, Smartphone, QrCode, X, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

function QRModal({ sessionId, initialQrCode, onClose }: { sessionId: string, initialQrCode?: string, onClose: () => void }) {
  const { data: session, refetch } = useSession(sessionId);
  const start = useStartSession();

  // Prefer live polled qrCode, but fall back to the one from the start response
  const qrCodeToShow = session?.qrCode || initialQrCode;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-2xl relative animate-slide-up border border-border">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-full">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-display font-bold mb-4 text-center">Scan QR Code</h3>
        
        <div className="bg-white p-4 rounded-2xl flex items-center justify-center aspect-square mb-6">
          {session?.status === 'connected' ? (
             <div className="flex flex-col items-center text-slate-800">
               <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                  <Smartphone className="w-8 h-8" />
               </div>
               <p className="font-medium text-center text-emerald-700">Successfully Connected!</p>
             </div>
          ) : qrCodeToShow ? (
            <img src={qrCodeToShow} alt="WhatsApp QR Code" className="w-full h-full object-contain" />
          ) : session?.status === 'connecting' || start.isPending ? (
             <div className="flex flex-col items-center text-slate-800">
               <RefreshCw className="w-10 h-10 animate-spin mb-4 text-primary" />
               <p className="font-medium text-center">Generating QR...</p>
             </div>
          ) : (
            <div className="text-center text-slate-500">
               <p>Click below to generate QR</p>
            </div>
          )}
        </div>

        {qrCodeToShow && session?.status !== 'connected' && (
          <p className="text-center text-sm text-muted-foreground mb-4">
            Open WhatsApp → Linked Devices → Link a device → Scan this QR code
          </p>
        )}

        <div className="flex justify-center gap-3">
          {(!qrCodeToShow && session?.status !== 'connected') && (
            <Button onClick={() => start.mutate(sessionId)} isLoading={start.isPending} className="w-full">
              Generate QR
            </Button>
          )}
          {session?.status === 'connected' && (
            <Button onClick={onClose} variant="secondary" className="w-full">
              Done
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Sessions() {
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
          <h1 className="text-3xl font-display font-bold mb-2">Sessions</h1>
          <p className="text-muted-foreground">Manage your WhatsApp device connections.</p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="w-5 h-5 mr-2" />
          Add Device
        </Button>
      </div>

      {isCreating && (
        <Card className="mb-8 border-primary/50 shadow-primary/10 shadow-xl">
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2 ml-1">Device Label (Optional)</label>
                <Input 
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="e.g. Support Number 1"
                  autoFocus
                />
              </div>
              <Button type="submit" isLoading={create.isPending}>Save</Button>
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="h-48 animate-pulse bg-card/50" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl">
          <Smartphone className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold mb-2">No sessions found</h3>
          <p className="text-muted-foreground mb-6">Connect your first WhatsApp number to get started.</p>
          <Button onClick={() => setIsCreating(true)}>Add your first device</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {sessions.map((session: any) => (
            <Card key={session.sessionId} className="flex flex-col">
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{session.label || session.phoneNumber || 'Unnamed Device'}</h3>
                    <p className="text-xs text-muted-foreground font-mono mt-1">ID: {session.sessionId.slice(0,8)}...</p>
                  </div>
                  <SessionStatusBadge status={session.status} />
                </div>
                
                <div className="text-sm text-muted-foreground mb-6 mt-auto">
                  Created: {format(new Date(session.createdAt), 'MMM d, yyyy')}
                </div>

                <div className="flex gap-2 pt-4 border-t border-border">
                  {session.status === 'disconnected' || session.status === 'error' ? (
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="flex-1 bg-primary/10 text-primary hover:bg-primary/20"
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
                      <QrCode className="w-4 h-4 mr-2" /> Connect
                    </Button>
                  ) : session.status === 'connecting' || session.status === 'qr_pending' ? (
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="flex-1 bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20"
                      onClick={() => setActiveQrSession(session.sessionId)}
                    >
                      <QrCode className="w-4 h-4 mr-2" /> Show QR
                    </Button>
                  ) : (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => stop.mutate(session.sessionId)}
                      isLoading={stop.isPending}
                    >
                      <Square className="w-4 h-4 mr-2 text-destructive" /> Stop
                    </Button>
                  )}
                  
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="shrink-0 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                    onClick={() => {
                      if(confirm('Are you sure you want to delete this session permanently?')) {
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
