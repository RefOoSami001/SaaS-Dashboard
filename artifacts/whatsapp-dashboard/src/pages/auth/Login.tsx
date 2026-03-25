import { useState } from 'react';
import { useLogin } from '@/hooks/use-auth';
import { Link } from 'wouter';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { MessageSquare, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <div className="min-h-screen w-full flex dark auth-gradient relative overflow-hidden">

      {/* Decorative orbs */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full opacity-20 blur-3xl bg-emerald-500 pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-10 blur-3xl bg-primary pointer-events-none" />
      <div className="absolute top-[40%] right-[20%] w-[200px] h-[200px] rounded-full opacity-10 blur-2xl bg-emerald-400 pointer-events-none" />

      {/* Left brand panel (hidden on mobile) */}
      <div className="hidden lg:flex w-[45%] flex-col justify-between p-14 relative border-r border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center shadow-lg shadow-primary/30">
            <MessageSquare className="text-white w-5 h-5" />
          </div>
          <span className="text-white text-xl font-bold">Replyo</span>
        </div>

        <div>
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs text-white/70 font-medium">Powered by Gemini AI</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Automate your<br />
            <span className="text-primary">WhatsApp</span> business
          </h2>
          <p className="text-white/50 text-base leading-relaxed max-w-sm">
            Connect devices, build AI agents, and send messages at scale — all from one elegant dashboard.
          </p>

          <div className="mt-10 space-y-3">
            {['Multi-device WhatsApp management', 'AI-powered auto-responses', 'Real-time session monitoring'].map((f) => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                </div>
                <span className="text-white/60 text-sm">{f}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/20 text-xs">© 2026 Replyo. All rights reserved.</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 relative">
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <div className="flex justify-center mb-8 lg:hidden">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center shadow-2xl shadow-primary/40">
              <MessageSquare className="text-white w-7 h-7" />
            </div>
          </div>

          <div className="animate-slide-up">
            <h1 className="text-3xl font-bold text-white mb-1">Welcome back</h1>
            <p className="text-white/45 text-sm mb-8">
              Sign in to your <span className="text-primary font-semibold">Replyo</span> workspace
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-white/70">Email address</label>
                <div className="relative">
                  <Mail className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex h-12 w-full rounded-xl border-[1.5px] border-white/10 bg-white/5 text-white px-4 py-2 ps-10 text-sm font-medium placeholder:text-white/25 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-white/20 transition-all duration-200"
                    style={{ fontFamily: 'Alexandria, sans-serif' }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-white/70">Password</label>
                <div className="relative">
                  <Lock className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex h-12 w-full rounded-xl border-[1.5px] border-white/10 bg-white/5 text-white px-4 py-2 ps-10 text-sm font-medium placeholder:text-white/25 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-white/20 transition-all duration-200"
                    style={{ fontFamily: 'Alexandria, sans-serif' }}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-sm mt-2 gap-2"
                isLoading={login.isPending}
              >
                Sign In
                {!login.isPending && <ArrowRight className="w-4 h-4" />}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-white/35">
              Don't have an account?{' '}
              <Link href="/register" className="text-primary hover:text-primary/80 font-semibold transition-colors">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
