import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { useSessions } from '@/hooks/use-sessions';
import { useAiAgents } from '@/hooks/use-agents';
import { Link } from 'wouter';
import { MessageSquare, Bot, Zap, Smartphone, ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const { data: sessions = [], isLoading: loadingSessions } = useSessions();
  const { data: agents = [], isLoading: loadingAgents } = useAiAgents();

  const connectedCount = sessions.filter((s: any) => s.status === 'connected').length;
  const activeAgentsCount = agents.filter((a: any) => a.enabled).length;

  const StatCard = ({ title, value, icon: Icon, colorClass, loading }: any) => (
    <Card className="overflow-hidden group hover:border-primary/50 transition-colors">
      <CardContent className="p-6 relative">
        <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 group-hover:scale-150 transition-transform duration-500 ${colorClass}`} />
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            {loading ? (
              <div className="h-10 w-20 bg-muted animate-pulse rounded-md" />
            ) : (
              <h3 className="text-4xl font-display font-bold">{value}</h3>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-background border border-border ${colorClass} text-opacity-100`}>
            <Icon className="w-6 h-6" style={{ color: 'currentColor' }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Overview</h1>
        <p className="text-muted-foreground">Monitor your WhatsApp automation workspace.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard 
          title="Total Sessions" 
          value={sessions.length} 
          icon={Smartphone} 
          colorClass="text-blue-500 bg-blue-500"
          loading={loadingSessions} 
        />
        <StatCard 
          title="Connected" 
          value={connectedCount} 
          icon={Zap} 
          colorClass="text-emerald-500 bg-emerald-500"
          loading={loadingSessions} 
        />
        <StatCard 
          title="Total AI Agents" 
          value={agents.length} 
          icon={Bot} 
          colorClass="text-purple-500 bg-purple-500"
          loading={loadingAgents} 
        />
        <StatCard 
          title="Active Agents" 
          value={activeAgentsCount} 
          icon={MessageSquare} 
          colorClass="text-pink-500 bg-pink-500"
          loading={loadingAgents} 
        />
      </div>

      <h2 className="text-2xl font-display font-bold mb-6">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/sessions">
          <div className="p-6 rounded-2xl glass-panel group cursor-pointer hover:border-primary/50 transition-all hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              <Smartphone className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2 flex items-center justify-between">
              Manage Sessions
              <ArrowRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </h3>
            <p className="text-muted-foreground text-sm">Add new numbers or check connection statuses.</p>
          </div>
        </Link>

        <Link href="/send">
          <div className="p-6 rounded-2xl glass-panel group cursor-pointer hover:border-emerald-500/50 transition-all hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2 flex items-center justify-between">
              Send Message
              <ArrowRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </h3>
            <p className="text-muted-foreground text-sm">Quickly send a manual message to any contact.</p>
          </div>
        </Link>

        <Link href="/ai-agents">
          <div className="p-6 rounded-2xl glass-panel group cursor-pointer hover:border-purple-500/50 transition-all hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2 flex items-center justify-between">
              Configure AI
              <ArrowRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </h3>
            <p className="text-muted-foreground text-sm">Train your AI assistants and set business rules.</p>
          </div>
        </Link>
      </div>
    </AppLayout>
  );
}
