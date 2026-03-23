import { useState, useEffect } from 'react';
import { useRoute, Link } from 'wouter';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/use-app-store';
import { t } from '@/lib/i18n';
import { useAiAgent, useCreateOrUpdateAgent, usePatchAgent, useDeleteAgent } from '@/hooks/use-agents';
import { 
  ArrowLeft, Save, Trash2, CheckCircle2, Building2, Globe2, 
  FileText, ShoppingBag, MessageCircle, Key, Brain, 
  Keyboard, Clock, Hash, Zap, ZapOff, Bot
} from 'lucide-react';

function ToggleSwitch({ checked, onChange, size = 'md' }: { checked: boolean; onChange: (v: boolean) => void; size?: 'sm' | 'md' }) {
  const sm = size === 'sm';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        sm ? 'w-9 h-5' : 'w-12 h-6'
      } ${checked ? 'bg-primary' : 'bg-muted'}`}
    >
      <span
        className={`pointer-events-none inline-block rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ${
          sm ? 'w-4 h-4' : 'w-5 h-5'
        } ${checked ? (sm ? 'translate-x-4' : 'translate-x-6') : 'translate-x-0'}`}
      />
    </button>
  );
}

function SliderField({ label, value, min, max, onChange, description, icon: Icon }: {
  label: string; value: number; min: number; max: number;
  onChange: (v: number) => void; description?: string; icon?: any;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-muted-foreground" />}
          {label}
        </label>
        <span className="text-sm font-bold tabular-nums bg-primary/10 text-primary px-3 py-0.5 rounded-full min-w-[3rem] text-center">
          {value}
        </span>
      </div>
      <div className="relative h-6 flex items-center">
        <div className="absolute w-full h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-all duration-150" style={{ width: `${pct}%` }} />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={e => onChange(parseInt(e.target.value))}
          className="relative w-full h-2 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-primary/30 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:cursor-pointer"
        />
      </div>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </div>
  );
}

export default function ConfigureAgent() {
  const lang = useAppStore((s) => s.lang);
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
        geminiApiKey: '',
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

  const update = (partial: Partial<typeof formData>) => setFormData(prev => ({ ...prev, ...partial }));
  const updateTyping = (partial: Partial<typeof formData.typingIndicator>) =>
    setFormData(prev => ({ ...prev, typingIndicator: { ...prev.typingIndicator, ...partial } }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = { ...formData };
    if (!payload.geminiApiKey) delete payload.geminiApiKey;
    if (agent) {
      patch.mutate({ sessionId, data: payload });
    } else {
      createOrUpdate.mutate({ sessionId, data: payload });
    }
  };

  if (isLoading) return <AppLayout><div className="animate-pulse h-96 bg-card rounded-2xl" /></AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <Link href="/ai-agents" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t(lang, 'configure.backToAgents')}
        </Link>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold mb-1">{t(lang, 'configure.title')}</h1>
            <p className="text-muted-foreground text-sm font-mono">{t(lang, 'configure.device')}: {sessionId.slice(0, 20)}…</p>
          </div>
          <div className="flex items-center gap-3 bg-muted/40 rounded-2xl px-4 py-3 border border-border">
            {formData.enabled ? <Zap className="w-5 h-5 text-primary" /> : <ZapOff className="w-5 h-5 text-muted-foreground" />}
            <span className={`text-sm font-bold ${formData.enabled ? 'text-primary' : 'text-muted-foreground'}`}>
              {formData.enabled ? t(lang, 'common.active') : t(lang, 'common.inactive')}
            </span>
            <ToggleSwitch
              checked={formData.enabled}
              onChange={(v) => update({ enabled: v })}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">

            {/* Business Identity */}
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold">{t(lang, 'configure.businessIdentity')}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                      {t(lang, 'configure.businessName')} *
                    </label>
                    <Input required value={formData.businessName} onChange={e => update({ businessName: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                      <Globe2 className="w-3.5 h-3.5 text-muted-foreground" />
                      {t(lang, 'configure.language')}
                    </label>
                    <select
                      className="styled-select"
                      value={formData.languagePreference}
                      onChange={e => update({ languagePreference: e.target.value })}
                    >
                      <option>Auto</option>
                      <option>English</option>
                      <option>Arabic</option>
                      <option>Spanish</option>
                      <option>French</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                    {t(lang, 'configure.businessDesc')} *
                  </label>
                  <textarea
                    required
                    className="flex min-h-[90px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none resize-y"
                    placeholder={t(lang, 'configure.businessDescPlaceholder')}
                    value={formData.businessDescription}
                    onChange={e => update({ businessDescription: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-muted-foreground" />
                    {t(lang, 'configure.services')}
                  </label>
                  <textarea
                    className="flex min-h-[90px] w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none resize-y"
                    placeholder={t(lang, 'configure.servicesPlaceholder')}
                    value={formData.servicesAndProducts}
                    onChange={e => update({ servicesAndProducts: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-muted-foreground" />
                    {t(lang, 'configure.tone')} *
                  </label>
                  <Input
                    required
                    placeholder={t(lang, 'configure.tonePlaceholder')}
                    value={formData.toneOfVoice}
                    onChange={e => update({ toneOfVoice: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* AI Engine */}
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 text-violet-500 flex items-center justify-center">
                    <Brain className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold">{t(lang, 'configure.aiEngine')}</h3>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-muted-foreground" />
                      {t(lang, 'configure.geminiKey')} {!agent && '*'}
                    </span>
                    {agent?.hasGeminiKey && (
                      <span className="text-emerald-500 flex items-center gap-1 text-xs font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t(lang, 'configure.keySaved')}
                      </span>
                    )}
                  </label>
                  <Input
                    type="password"
                    required={!agent}
                    placeholder={agent?.hasGeminiKey ? '•••••••••••••••• (Leave blank to keep)' : t(lang, 'configure.keyPlaceholder')}
                    value={formData.geminiApiKey}
                    onChange={e => update({ geminiApiKey: e.target.value })}
                  />
                </div>

                <SliderField
                  label={t(lang, 'configure.memory')}
                  value={formData.memoryRetentionMessageCount}
                  min={1}
                  max={100}
                  onChange={v => update({ memoryRetentionMessageCount: v })}
                  description={t(lang, 'configure.memoryDesc')}
                  icon={Brain}
                />
              </CardContent>
            </Card>

            {/* Humanized Typing */}
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                      <Keyboard className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold">{t(lang, 'configure.typingTitle')}</h3>
                  </div>
                  <ToggleSwitch
                    checked={formData.typingIndicator.enabled}
                    onChange={(v) => updateTyping({ enabled: v })}
                    size="sm"
                  />
                </div>

                <div className={`space-y-5 transition-opacity duration-200 ${!formData.typingIndicator.enabled ? 'opacity-40 pointer-events-none' : ''}`}>
                  <SliderField
                    label={t(lang, 'configure.typingDuration')}
                    value={formData.typingIndicator.typingDurationMs}
                    min={100}
                    max={5000}
                    onChange={v => updateTyping({ typingDurationMs: v })}
                    icon={Clock}
                  />
                  <SliderField
                    label={t(lang, 'configure.minWords')}
                    value={formData.typingIndicator.minWordCount}
                    min={1}
                    max={50}
                    onChange={v => updateTyping({ minWordCount: v })}
                    icon={Hash}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between pt-2 pb-10">
              {agent ? (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    if (confirm(t(lang, 'configure.deleteConfirm'))) {
                      remove.mutate(sessionId, { onSuccess: () => history.back() });
                    }
                  }}
                  isLoading={remove.isPending}
                >
                  <Trash2 className="w-4 h-4 me-2" /> {t(lang, 'configure.deleteAgent')}
                </Button>
              ) : <div />}

              <Button type="submit" size="lg" isLoading={createOrUpdate.isPending || patch.isPending}>
                <Save className="w-5 h-5 me-2" />
                {agent ? t(lang, 'configure.updateAgent') : t(lang, 'configure.createAgent')}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
