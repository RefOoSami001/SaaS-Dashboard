import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { useSessions } from '@/hooks/use-sessions';
import { useAiAgents } from '@/hooks/use-agents';
import { useAppStore } from '@/store/use-app-store';
import { t } from '@/lib/i18n';
import { Link } from 'wouter';
import { 
  MessageSquare, Bot, Zap, Smartphone, ArrowRight, 
  TrendingUp, Wifi, WifiOff, RefreshCw, Activity,
  CheckCircle2, AlertCircle, Users, Send
} from 'lucide-react';

export default function Dashboard() {
  const lang = useAppStore((s) => s.lang);
  const { data: sessions = [], isLoading: loadingSessions } = useSessions();
  const { data: agents = [], isLoading: loadingAgents } = useAiAgents();

  const connectedCount = sessions.filter((s: any) => s.status === 'connected').length;
  const disconnectedCount = sessions.filter((s: any) => s.status === 'disconnected' || s.status === 'error').length;
  const connectingCount = sessions.filter((s: any) => s.status === 'connecting' || s.status === 'qr_pending').length;
  const activeAgentsCount = agents.filter((a: any) => a.enabled).length;
  const uptimeRate = sessions.length > 0 ? Math.round((connectedCount / sessions.length) * 100) : 0;

  const stats = [
    {
      title: t(lang, 'dashboard.totalSessions'),
      value: sessions.length,
      icon: Smartphone,
      gradient: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-500/10',
      text: 'text-blue-500',
      loading: loadingSessions,
    },
    {
      title: t(lang, 'dashboard.connectedSessions'),
      value: connectedCount,
      icon: Wifi,
      gradient: 'from-emerald-500 to-emerald-600',
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-500',
      loading: loadingSessions,
    },
    {
      title: t(lang, 'dashboard.activeAgents'),
      value: activeAgentsCount,
      icon: Bot,
      gradient: 'from-violet-500 to-violet-600',
      bg: 'bg-violet-500/10',
      text: 'text-violet-500',
      loading: loadingAgents,
    },
    {
      title: t(lang, 'dashboard.uptimeRate'),
      value: `${uptimeRate}%`,
      icon: TrendingUp,
      gradient: 'from-pink-500 to-rose-500',
      bg: 'bg-pink-500/10',
      text: 'text-pink-500',
      loading: loadingSessions,
    },
  ];

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-1">{t(lang, 'dashboard.title')}</h1>
        <p className="text-muted-foreground text-sm">{t(lang, 'dashboard.subtitle')}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.title} className="overflow-hidden group hover:border-primary/30 transition-all duration-300">
            <CardContent className="p-5 relative">
              <div className={`absolute -end-4 -top-4 w-20 h-20 rounded-full opacity-5 blur-xl group-hover:opacity-10 transition-opacity ${stat.bg}`} />
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.text} flex items-center justify-center shrink-0`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <Activity className="w-4 h-4 text-muted-foreground/30" />
              </div>
              {stat.loading ? (
                <div className="h-8 w-16 bg-muted animate-pulse rounded-md mb-1" />
              ) : (
                <h3 className="text-3xl font-display font-bold mb-0.5">{stat.value}</h3>
              )}
              <p className="text-xs text-muted-foreground font-medium">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* System Health */}
        <Card className="lg:col-span-1">
          <CardContent className="p-5">
            <h2 className="text-base font-bold mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              {t(lang, 'dashboard.systemHealth')}
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-border/50">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{t(lang, 'dashboard.connectedSessions')}</span>
                </div>
                <span className="font-bold text-emerald-500">{connectedCount}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border/50">
                <div className="flex items-center gap-2 text-sm">
                  <WifiOff className="w-4 h-4 text-muted-foreground" />
                  <span>{t(lang, 'dashboard.disconnectedSessions')}</span>
                </div>
                <span className="font-bold">{disconnectedCount}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border/50">
                <div className="flex items-center gap-2 text-sm">
                  <RefreshCw className="w-4 h-4 text-yellow-500" />
                  <span>{t(lang, 'common.connecting')}</span>
                </div>
                <span className="font-bold text-yellow-500">{connectingCount}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2 text-sm">
                  <Bot className="w-4 h-4 text-violet-500" />
                  <span>{t(lang, 'dashboard.activeAgents')}</span>
                </div>
                <span className="font-bold text-violet-500">{activeAgentsCount}</span>
              </div>
            </div>
            {sessions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border/50">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>{t(lang, 'dashboard.uptimeRate')}</span>
                  <span className="font-semibold text-foreground">{uptimeRate}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-all duration-700"
                    style={{ width: `${uptimeRate}%` }}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Device Status List */}
        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <h2 className="text-base font-bold mb-4 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-primary" />
              {t(lang, 'dashboard.recentActivity')}
            </h2>
            {loadingSessions ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-12 bg-muted/50 rounded-xl animate-pulse" />)}
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Smartphone className="w-10 h-10 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No devices connected</p>
              </div>
            ) : (
              <div className="space-y-2">
                {sessions.slice(0, 6).map((session: any) => {
                  const agent = agents.find((a: any) => a.sessionPublicId === session.sessionId);
                  return (
                    <div key={session.sessionId} className="flex items-center gap-3 p-3 rounded-xl bg-muted/20 hover:bg-muted/40 transition-colors">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        session.status === 'connected' ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50 animate-pulse' :
                        session.status === 'connecting' || session.status === 'qr_pending' ? 'bg-yellow-500' :
                        session.status === 'error' ? 'bg-red-500' : 'bg-muted-foreground/40'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{session.label || session.phoneNumber || 'Unnamed Device'}</p>
                        <p className="text-xs text-muted-foreground">{session.status}</p>
                      </div>
                      {agent?.enabled && (
                        <div className="flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full shrink-0">
                          <Bot className="w-3 h-3" />
                          AI
                        </div>
                      )}
                    </div>
                  );
                })}
                {sessions.length > 6 && (
                  <p className="text-xs text-muted-foreground text-center pt-1">+{sessions.length - 6} more devices</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <h2 className="text-lg font-bold mb-4">{t(lang, 'dashboard.quickActions')}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/sessions">
          <div className="p-5 rounded-2xl glass-panel group cursor-pointer hover:border-primary/50 transition-all hover:-translate-y-1 duration-200">
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-bold mb-1 flex items-center justify-between">
              {t(lang, 'dashboard.manageSessions')}
              <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </h3>
            <p className="text-muted-foreground text-sm">{t(lang, 'dashboard.manageSessionsDesc')}</p>
          </div>
        </Link>

        <Link href="/send">
          <div className="p-5 rounded-2xl glass-panel group cursor-pointer hover:border-emerald-500/50 transition-all hover:-translate-y-1 duration-200">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
              <Send className="w-5 h-5" />
            </div>
            <h3 className="font-bold mb-1 flex items-center justify-between">
              {t(lang, 'dashboard.sendMessage')}
              <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </h3>
            <p className="text-muted-foreground text-sm">{t(lang, 'dashboard.sendMessageDesc')}</p>
          </div>
        </Link>

        <Link href="/ai-agents">
          <div className="p-5 rounded-2xl glass-panel group cursor-pointer hover:border-violet-500/50 transition-all hover:-translate-y-1 duration-200">
            <div className="w-11 h-11 rounded-xl bg-violet-500/10 text-violet-500 flex items-center justify-center mb-4">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="font-bold mb-1 flex items-center justify-between">
              {t(lang, 'dashboard.configureAI')}
              <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </h3>
            <p className="text-muted-foreground text-sm">{t(lang, 'dashboard.configureAIDesc')}</p>
          </div>
        </Link>
      </div>
    </AppLayout>
  );
}
