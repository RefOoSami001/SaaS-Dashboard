import { useState } from 'react';
import { useLogin } from '@/hooks/use-auth';
import { Link } from 'wouter';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { MessageSquare } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <div className="min-h-screen w-full flex bg-background dark relative overflow-hidden">
      {/* Background Image/Effect */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Background" 
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-3xl" />
      </div>

      <div className="flex-1 flex flex-col justify-center items-center relative z-10 px-4">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center shadow-2xl shadow-primary/30">
              <MessageSquare className="text-white w-8 h-8" />
            </div>
          </div>
          
          <div className="bg-card/60 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl shadow-black/20 animate-slide-up">
            <h1 className="text-3xl font-display font-bold text-center mb-2">Welcome Back</h1>
            <p className="text-muted-foreground text-center mb-8">Sign in to your <span className="text-primary font-semibold">Alexandria</span> workspace</p>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2 ml-1 text-foreground/80">Email Address</label>
                <Input 
                  type="email" 
                  required 
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background/50 border-white/10 focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 ml-1 text-foreground/80">Password</label>
                <Input 
                  type="password" 
                  required 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-background/50 border-white/10 focus:border-primary"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-14 text-lg mt-4" 
                isLoading={login.isPending}
              >
                Sign In
              </Button>
            </form>
            
            <div className="mt-8 text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/register" className="text-primary hover:text-primary/80 font-semibold transition-colors">
                Create one now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
