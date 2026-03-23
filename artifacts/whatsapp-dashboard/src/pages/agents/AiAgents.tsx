import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SessionStatusBadge } from '@/components/ui/StatusBadge';
import { useSessions } from '@/hooks/use-sessions';
import { useAiAgents } from '@/hooks/use-agents';
import { Link } from 'wouter';
import { Bot, Settings, Power, PowerOff } from 'lucide-react';

export default function AiAgents() {
  const { data: sessions = [], isLoading: loadingSessions } = useSessions();
  const { data: agents = [], isLoading: loadingAgents } = useAiAgents();

  const isLoading = loadingSessions || loadingAgents;

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">AI Agents</h1>
        <p className="text-muted-foreground">Configure AI auto-responders for your connected devices.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {[1, 2].map(i => <Card key={i} className="h-40 animate-pulse bg-card/50" />)}
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl">
          <Bot className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold mb-2">No devices found</h3>
          <p className="text-muted-foreground mb-6">Connect a WhatsApp device first to attach an AI agent.</p>
          <Link href="/sessions">
            <Button>Go to Sessions</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {sessions.map((session: any) => {
            const agent = agents.find((a: any) => a.sessionId === session.sessionId);
            
            return (
              <Card key={session.sessionId} className={`overflow-hidden transition-all duration-300 ${agent?.enabled ? 'border-primary shadow-lg shadow-primary/10' : ''}`}>
                <CardContent className="p-0 flex flex-col sm:flex-row h-full">
                  <div className={`p-6 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-border shrink-0 sm:w-48 bg-background/50 ${agent?.enabled ? 'bg-primary/5' : ''}`}>
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-3 ${agent?.enabled ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30' : 'bg-muted text-muted-foreground'}`}>
                      <Bot className="w-8 h-8" />
                    </div>
                    <div className={`text-sm font-bold flex items-center gap-2 ${agent?.enabled ? 'text-primary' : 'text-muted-foreground'}`}>
                      {agent?.enabled ? <><Power className="w-4 h-4" /> ACTIVE</> : <><PowerOff className="w-4 h-4" /> INACTIVE</>}
                    </div>
                  </div>
                  
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-lg mb-1">{session.label || session.phoneNumber || 'Unnamed Device'}</h3>
                        <p className="text-sm text-muted-foreground">ID: {session.sessionId.slice(0,8)}</p>
                      </div>
                      <SessionStatusBadge status={session.status} />
                    </div>
                    
                    <div className="mt-4 mb-6 flex-1">
                      {agent ? (
                        <div>
                          <p className="text-sm font-medium mb-1 line-clamp-1">{agent.businessName}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2">{agent.businessDescription}</p>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">No AI configured for this device.</p>
                      )}
                    </div>
                    
                    <div className="mt-auto">
                      <Link href={`/ai-agents/${session.sessionId}`}>
                        <Button variant={agent ? "outline" : "default"} className="w-full">
                          <Settings className="w-4 h-4 mr-2" />
                          {agent ? "Configure Agent" : "Setup AI Agent"}
                        </Button>
                      </Link>
                    </div>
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
