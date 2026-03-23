import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SessionStatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/store/use-app-store';
import { t } from '@/lib/i18n';
import { useSessions } from '@/hooks/use-sessions';
import { useAiAgents } from '@/hooks/use-agents';
import { Link } from 'wouter';
import { Bot, Settings, Zap, ZapOff, Smartphone, MessageSquare, Brain, ChevronRight } from 'lucide-react';

export default function AiAgents() {
  const lang = useAppStore((s) => s.lang);
  const { data: sessions = [], isLoading: loadingSessions } = useSessions();
  const { data: agents = [], isLoading: loadingAgents } = useAiAgents();

  const isLoading = loadingSessions || loadingAgents;

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-1">{t(lang, 'agents.title')}</h1>
        <p className="text-muted-foreground text-sm">{t(lang, 'agents.subtitle')}</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {[1, 2].map(i => <Card key={i} className="h-44 animate-pulse bg-card/50" />)}
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-24 border-2 border-dashed border-border rounded-3xl">
          <Bot className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-30" />
          <h3 className="text-xl font-bold mb-2">{t(lang, 'agents.noDevices')}</h3>
          <p className="text-muted-foreground mb-6 text-sm">{t(lang, 'agents.noDevicesDesc')}</p>
          <Link href="/sessions">
            <Button>{t(lang, 'agents.goToSessions')}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {sessions.map((session: any) => {
            const agent = agents.find((a: any) => a.sessionId === session.sessionId);
            const isActive = !!agent?.enabled;

            return (
              <Card
                key={session.sessionId}
                className={`overflow-hidden transition-all duration-300 hover:shadow-lg ${
                  isActive ? 'border-primary/40 shadow-primary/5 shadow-md' : 'hover:border-border/80'
                }`}
              >
                <CardContent className="p-0">
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`relative w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-gradient-to-br from-primary to-emerald-600 shadow-lg shadow-primary/30'
                          : 'bg-muted/60'
                      }`}>
                        <Bot className={`w-7 h-7 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                        <div className={`absolute -top-1 -end-1 w-4 h-4 rounded-full border-2 border-card ${
                          isActive ? 'bg-emerald-400' : 'bg-muted-foreground/40'
                        }`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="font-bold text-base truncate">
                            {session.label || session.phoneNumber || 'Unnamed Device'}
                          </h3>
                          <SessionStatusBadge status={session.status} />
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
                          <Smartphone className="w-3.5 h-3.5 shrink-0" />
                          <span className="font-mono truncate">{session.sessionId.slice(0, 16)}…</span>
                        </div>

                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'bg-muted/60 text-muted-foreground'
                        }`}>
                          {isActive ? <Zap className="w-3 h-3" /> : <ZapOff className="w-3 h-3" />}
                          {isActive ? t(lang, 'common.active') : t(lang, 'common.inactive')}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-border/60">
                      {agent ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Brain className="w-4 h-4 text-primary shrink-0" />
                            <p className="text-sm font-semibold truncate">{agent.businessName}</p>
                          </div>
                          <div className="flex items-start gap-2">
                            <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                            <p className="text-xs text-muted-foreground line-clamp-2">{agent.businessDescription}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Bot className="w-4 h-4 shrink-0" />
                          <div>
                            <p className="text-sm font-medium">{t(lang, 'agents.noAgentConfigured')}</p>
                            <p className="text-xs">{t(lang, 'agents.noAgentDesc')}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5">
                    <Link href={`/ai-agents/${session.sessionId}`}>
                      <Button
                        variant={agent ? 'outline' : 'default'}
                        className="w-full group"
                      >
                        <Settings className="w-4 h-4 me-2" />
                        {agent ? t(lang, 'agents.configureAgent') : t(lang, 'agents.setupAgent')}
                        <ChevronRight className="w-4 h-4 ms-auto opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
