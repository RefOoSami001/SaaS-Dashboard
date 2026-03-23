import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useSessions } from '@/hooks/use-sessions';
import { useContacts, useSyncContacts, useDeleteContact } from '@/hooks/use-contacts';
import { Users, Search, RefreshCw, Trash2, Building2 } from 'lucide-react';
import { format } from 'date-fns';

export default function Contacts() {
  const { data: sessions = [] } = useSessions();
  const connectedSessions = sessions.filter((s: any) => s.status === 'connected');
  
  const [sessionId, setSessionId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Auto-select first connected session if none selected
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
          <h1 className="text-3xl font-display font-bold mb-2">Contacts</h1>
          <p className="text-muted-foreground">Manage your synced WhatsApp contacts.</p>
        </div>
        
        <div className="flex gap-3">
          <select 
            className="flex h-12 rounded-xl border border-border bg-card px-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
            value={sessionId}
            onChange={(e) => {
              setSessionId(e.target.value);
              setPage(1);
            }}
          >
            <option value="" disabled>Select Device...</option>
            {sessions.map((s: any) => (
              <option key={s.sessionId} value={s.sessionId}>
                {s.label || s.phoneNumber || s.sessionId.slice(0,8)} ({s.status})
              </option>
            ))}
          </select>
          
          <Button 
            onClick={() => sync.mutate(sessionId)} 
            isLoading={sync.isPending}
            disabled={!sessionId || !connectedSessions.find((s:any)=>s.sessionId===sessionId)}
            variant="secondary"
          >
            <RefreshCw className="w-4 h-4 mr-2" /> Sync
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input 
              placeholder="Search by name or number..." 
              className="pl-10"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground animate-pulse">Loading contacts...</div>
          ) : contacts.length === 0 ? (
            <div className="p-16 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground opacity-30 mb-4" />
              <p className="text-lg font-medium">No contacts found</p>
              <p className="text-muted-foreground">Try syncing or changing your search.</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground bg-muted/50 uppercase border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-semibold">Name</th>
                  <th className="px-6 py-4 font-semibold">Phone Number</th>
                  <th className="px-6 py-4 font-semibold">Type</th>
                  <th className="px-6 py-4 font-semibold">Last Seen</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact: any) => (
                  <tr key={contact.id} className="bg-card border-b border-border hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {contact.name || '-'}
                    </td>
                    <td className="px-6 py-4 font-mono">
                      {contact.phoneNumber}
                    </td>
                    <td className="px-6 py-4">
                      {contact.isBusiness ? (
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20"><Building2 className="w-3 h-3 mr-1"/> Business</Badge>
                      ) : (
                        <Badge variant="outline">Personal</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {contact.lastSeen ? format(new Date(parseInt(contact.lastSeen) * 1000), 'MMM d, yyyy') : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          if(confirm('Delete contact?')) remove.mutate(contact.id);
                        }}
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6 px-2">
          <p className="text-sm text-muted-foreground">Showing page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
