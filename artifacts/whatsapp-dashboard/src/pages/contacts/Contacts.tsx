import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/use-app-store';
import { t } from '@/lib/i18n';
import { useSessions } from '@/hooks/use-sessions';
import { useContacts, useSyncContacts, useDeleteContact } from '@/hooks/use-contacts';
import { Users, Search, RefreshCw, Trash2, Building2, Smartphone } from 'lucide-react';
import { format } from 'date-fns';

export default function Contacts() {
  const lang = useAppStore((s) => s.lang);
  const { data: sessions = [] } = useSessions();
  const connectedSessions = sessions.filter((s: any) => s.status === 'connected');

  const [sessionId, setSessionId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  if (!sessionId && connectedSessions.length > 0) {
    setSessionId(connectedSessions[0].sessionId);
  }

  const { data, isLoading } = useContacts(sessionId, { page, limit: 10, search });
  const sync = useSyncContacts();
  const remove = useDeleteContact();

  const contacts = data?.contacts || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 10);

  return (
    <AppLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold mb-1">{t(lang, 'contacts.title')}</h1>
          <p className="text-muted-foreground text-sm">{t(lang, 'contacts.subtitle')}</p>
        </div>

        <div className="flex gap-3 items-center">
          <div className="relative">
            <Smartphone className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 pointer-events-none" />
            <select
              style={{ paddingInlineStart: '2.25rem' }}
              value={sessionId}
              onChange={(e) => { setSessionId(e.target.value); setPage(1); }}
            >
              <option value="" disabled>{t(lang, 'contacts.selectDevice')}</option>
              {sessions.map((s: any) => (
                <option key={s.sessionId} value={s.sessionId}>
                  {s.label || s.phoneNumber || s.sessionId.slice(0, 8)} ({s.status})
                </option>
              ))}
            </select>
          </div>

          <Button
            onClick={() => sync.mutate(sessionId)}
            isLoading={sync.isPending}
            disabled={!sessionId || !connectedSessions.find((s: any) => s.sessionId === sessionId)}
            variant="secondary"
          >
            <RefreshCw className="w-4 h-4 me-2" /> {t(lang, 'common.sync')}
          </Button>
        </div>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 pointer-events-none" />
            <Input
              placeholder={t(lang, 'contacts.searchPlaceholder')}
              className="ps-9"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-10 text-center text-muted-foreground animate-pulse">{t(lang, 'common.loading')}</div>
          ) : contacts.length === 0 ? (
            <div className="p-16 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground opacity-20 mb-4" />
              <p className="text-lg font-bold">{t(lang, 'contacts.noContacts')}</p>
              <p className="text-muted-foreground text-sm">{t(lang, 'contacts.noContactsDesc')}</p>
            </div>
          ) : (
            <table className="w-full text-sm text-start">
              <thead className="text-xs text-muted-foreground bg-muted/40 uppercase border-b border-border">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">{t(lang, 'common.name')}</th>
                  <th className="px-5 py-3.5 font-semibold">{t(lang, 'common.phone')}</th>
                  <th className="px-5 py-3.5 font-semibold">{t(lang, 'common.type')}</th>
                  <th className="px-5 py-3.5 font-semibold">{t(lang, 'common.lastSeen')}</th>
                  <th className="px-5 py-3.5 font-semibold text-end">{t(lang, 'common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact: any) => (
                  <tr key={contact.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3.5 font-medium">{contact.name || '—'}</td>
                    <td className="px-5 py-3.5 font-mono text-xs">{contact.phoneNumber}</td>
                    <td className="px-5 py-3.5">
                      {contact.isBusiness ? (
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20 gap-1">
                          <Building2 className="w-3 h-3" /> {t(lang, 'common.business')}
                        </Badge>
                      ) : (
                        <Badge variant="outline">{t(lang, 'common.personal')}</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground text-xs">
                      {contact.lastSeen ? format(new Date(parseInt(contact.lastSeen) * 1000), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                        onClick={() => { if (confirm(t(lang, 'common.delete') + '?')) remove.mutate(contact.id); }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-5 px-1">
          <p className="text-sm text-muted-foreground">
            {t(lang, 'contacts.showingPage')} {page} {t(lang, 'common.of')} {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
              {t(lang, 'common.previous')}
            </Button>
            <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
              {t(lang, 'common.next')}
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
