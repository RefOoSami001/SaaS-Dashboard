import { useState, useEffect } from 'react';
import { useRoute, Link } from 'wouter';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAiAgent, useCreateOrUpdateAgent, usePatchAgent, useDeleteAgent } from '@/hooks/use-agents';
import { ArrowLeft, Save, Trash2, CheckCircle2 } from 'lucide-react';

export default function ConfigureAgent() {
  const [, params] = useRoute('/ai-agents/:sessionId');
  const sessionId = params?.sessionId || '';
  
  const { data: agent, isLoading } = useAiAgent(sessionId);
  const createOrUpdate = useCreateOrUpdateAgent();
  const patch = usePatchAgent();
  const remove = useDeleteAgent();

  const [formData, setFormData] = useState({
    businessName: '',
    businessDescription: '',
    servicesAndProducts: '',
    languagePreference: 'Auto',
    toneOfVoice: 'Professional and helpful',
    geminiApiKey: '',
    enabled: false,
    memoryRetentionMessageCount: 10,
    typingIndicator: {
      enabled: true,
      typingDurationMs: 1500,
      minWordCount: 5
    }
  });

  useEffect(() => {
    if (agent) {
      setFormData({
        businessName: agent.businessName || '',
        businessDescription: agent.businessDescription || '',
        servicesAndProducts: agent.servicesAndProducts || '',
        languagePreference: agent.languagePreference || 'Auto',
        toneOfVoice: agent.toneOfVoice || '',
        geminiApiKey: '', // Don't populate key
        enabled: !!agent.enabled,
        memoryRetentionMessageCount: agent.memoryRetentionMessageCount || 10,
        typingIndicator: {
          enabled: agent.typingIndicator?.enabled ?? true,
          typingDurationMs: agent.typingIndicator?.typingDurationMs ?? 1500,
          minWordCount: agent.typingIndicator?.minWordCount ?? 5
        }
      });
    }
  }, [agent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...formData };
    if (!payload.geminiApiKey) delete payload.geminiApiKey; // Don't send empty key on update
    
    if (agent) {
      patch.mutate({ sessionId, data: payload });
    } else {
      createOrUpdate.mutate({ sessionId, data: payload });
    }
  };

  if (isLoading) return <AppLayout><div className="animate-pulse h-96 bg-card rounded-2xl" /></AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <Link href="/ai-agents" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Agents
        </Link>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">Agent Configuration</h1>
            <p className="text-muted-foreground font-mono text-sm">Device: {sessionId}</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input 
                  type="checkbox" 
                  className="sr-only" 
                  checked={formData.enabled}
                  onChange={(e) => setFormData({...formData, enabled: e.target.checked})}
                />
                <div className={`block w-14 h-8 rounded-full transition-colors ${formData.enabled ? 'bg-primary' : 'bg-muted'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${formData.enabled ? 'transform translate-x-6' : ''}`}></div>
              </div>
              <div className="ml-3 text-sm font-bold">
                {formData.enabled ? 'ACTIVE' : 'INACTIVE'}
              </div>
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-8">
            <Card>
              <CardContent className="p-6 md:p-8 space-y-6">
                <h3 className="text-xl font-bold mb-4 border-b border-border pb-2">Business Identity</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Business Name *</label>
                    <Input 
                      required
                      value={formData.businessName}
                      onChange={e => setFormData({...formData, businessName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Language Preference</label>
                    <select 
                      className="flex h-12 w-full rounded-xl border border-border bg-background/50 px-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
                      value={formData.languagePreference}
                      onChange={e => setFormData({...formData, languagePreference: e.target.value})}
                    >
                      <option>Auto</option>
                      <option>English</option>
                      <option>Spanish</option>
                      <option>Arabic</option>
                      <option>French</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Business Description *</label>
                  <textarea 
                    required
                    className="flex min-h-[100px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none"
                    placeholder="Describe what your business does..."
                    value={formData.businessDescription}
                    onChange={e => setFormData({...formData, businessDescription: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Services & Products</label>
                  <textarea 
                    className="flex min-h-[100px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none"
                    placeholder="List specific offerings, prices, links..."
                    value={formData.servicesAndProducts}
                    onChange={e => setFormData({...formData, servicesAndProducts: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Tone of Voice *</label>
                  <Input 
                    required
                    placeholder="e.g. Professional, friendly, uses emojis"
                    value={formData.toneOfVoice}
                    onChange={e => setFormData({...formData, toneOfVoice: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 md:p-8 space-y-6">
                <h3 className="text-xl font-bold mb-4 border-b border-border pb-2">AI Engine Settings</h3>
                
                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center justify-between">
                    <span>Google Gemini API Key {!agent && '*'}</span>
                    {agent?.hasGeminiKey && <span className="text-emerald-500 flex items-center text-xs"><CheckCircle2 className="w-3 h-3 mr-1"/> Key Saved</span>}
                  </label>
                  <Input 
                    type="password"
                    required={!agent}
                    placeholder={agent?.hasGeminiKey ? "•••••••••••••••• (Leave blank to keep existing)" : "AIzaSy..."}
                    value={formData.geminiApiKey}
                    onChange={e => setFormData({...formData, geminiApiKey: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Memory Retention (Messages)</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="1" max="100" 
                      className="flex-1 accent-primary"
                      value={formData.memoryRetentionMessageCount}
                      onChange={e => setFormData({...formData, memoryRetentionMessageCount: parseInt(e.target.value)})}
                    />
                    <span className="w-12 text-center font-mono bg-muted py-1 rounded-md">{formData.memoryRetentionMessageCount}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">How many previous messages the AI remembers for context.</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 md:p-8 space-y-6">
                <div className="flex justify-between items-center mb-4 border-b border-border pb-2">
                  <h3 className="text-xl font-bold">Humanized Typing</h3>
                  <label className="flex items-center cursor-pointer">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        className="sr-only" 
                        checked={formData.typingIndicator.enabled}
                        onChange={(e) => setFormData({...formData, typingIndicator: {...formData.typingIndicator, enabled: e.target.checked}})}
                      />
                      <div className={`block w-10 h-6 rounded-full transition-colors ${formData.typingIndicator.enabled ? 'bg-primary' : 'bg-muted'}`}></div>
                      <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${formData.typingIndicator.enabled ? 'transform translate-x-4' : ''}`}></div>
                    </div>
                  </label>
                </div>
                
                <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 transition-opacity ${!formData.typingIndicator.enabled ? 'opacity-50 pointer-events-none' : ''}`}>
                  <div>
                    <label className="block text-sm font-medium mb-2">Typing Duration (ms)</label>
                    <Input 
                      type="number"
                      min="100" max="3000"
                      value={formData.typingIndicator.typingDurationMs}
                      onChange={e => setFormData({...formData, typingIndicator: {...formData.typingIndicator, typingDurationMs: parseInt(e.target.value)}})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Min Word Count to Trigger</label>
                    <Input 
                      type="number"
                      min="1" max="100"
                      value={formData.typingIndicator.minWordCount}
                      onChange={e => setFormData({...formData, typingIndicator: {...formData.typingIndicator, minWordCount: parseInt(e.target.value)}})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between pt-4 pb-10">
              {agent ? (
                <Button 
                  type="button" 
                  variant="destructive" 
                  onClick={() => {
                    if(confirm('Delete this AI configuration? This cannot be undone.')) {
                      remove.mutate(sessionId, { onSuccess: () => history.back() });
                    }
                  }}
                  isLoading={remove.isPending}
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete Agent
                </Button>
              ) : <div />}
              
              <Button 
                type="submit" 
                size="lg"
                isLoading={createOrUpdate.isPending || patch.isPending}
              >
                <Save className="w-5 h-5 mr-2" />
                {agent ? 'Update Agent' : 'Create Agent'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
