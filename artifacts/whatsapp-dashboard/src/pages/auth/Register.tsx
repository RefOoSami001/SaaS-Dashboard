import { useState } from 'react';
import { useRegister } from '@/hooks/use-auth';
import { Link } from 'wouter';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { MessageSquare, Mail, Lock, ArrowRight, Sparkles, Shield } from 'lucide-react';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const register = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate({ email, password });
  };

  return (
    <div className="min-h-screen w-full flex dark auth-gradient relative overflow-hidden">

      {/* Decorative orbs */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full opacity-20 blur-3xl bg-emerald-500 pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-10 blur-3xl bg-primary pointer-events-none" />

      {/* Left form panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 relative">
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <div className="flex justify-center mb-8 lg:hidden">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center shadow-2xl shadow-primary/40">
              <MessageSquare className="text-white w-7 h-7" />
            </div>
          </div>

          <div className="animate-slide-up">
            <h1 className="text-3xl font-bold text-white mb-1">Create account</h1>
            <p className="text-white/45 text-sm mb-8">
              Start your AI automation journey with <span className="text-primary font-semibold">Replyo</span>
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
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex h-12 w-full rounded-xl border-[1.5px] border-white/10 bg-white/5 text-white px-4 py-2 ps-10 text-sm font-medium placeholder:text-white/25 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-white/20 transition-all duration-200"
                    style={{ fontFamily: 'Alexandria, sans-serif' }}
                  />
                </div>
                <p className="text-xs text-white/30 mt-1.5 flex items-center gap-1.5">
                  <Shield className="w-3 h-3" /> Password must be at least 8 characters
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-sm mt-2 gap-2"
                isLoading={register.isPending}
              >
                Create Account
                {!register.isPending && <ArrowRight className="w-4 h-4" />}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-white/35">
              Already have an account?{' '}
              <Link href="/login" className="text-primary hover:text-primary/80 font-semibold transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right brand panel (hidden on mobile) */}
      <div className="hidden lg:flex w-[45%] flex-col justify-between p-14 relative border-l border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center shadow-lg shadow-primary/30">
            <MessageSquare className="text-white w-5 h-5" />
          </div>
          <span className="text-white text-xl font-bold">Replyo</span>
        </div>

        <div>
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs text-white/70 font-medium">Free to get started</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Everything you need to<br />
            grow with <span className="text-primary">AI</span>
          </h2>
          <p className="text-white/50 text-base leading-relaxed max-w-sm">
            Join businesses already using Replyo to automate customer conversations and drive growth.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4">
            {[
              { label: 'Sessions', desc: 'Multi-device support' },
              { label: 'AI Agents', desc: 'Gemini-powered replies' },
              { label: 'Real-time', desc: 'Live status monitoring' },
              { label: 'Secure', desc: 'End-to-end encrypted' },
            ].map((f) => (
              <div key={f.label} className="p-3 rounded-xl bg-white/5 border border-white/8">
                <p className="text-white font-semibold text-sm">{f.label}</p>
                <p className="text-white/40 text-xs mt-0.5">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/20 text-xs">© 2026 Replyo. All rights reserved.</p>
      </div>
    </div>
  );
}
