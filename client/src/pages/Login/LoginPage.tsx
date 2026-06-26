import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/authStore';
import { extractError } from '@/api/axios';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
type FormValues = z.infer<typeof schema>;

const DEMO = [
  { role: 'Administrator', email: 'admin@ebims.io' },
  { role: 'Security', email: 'security@ebims.io' },
  { role: 'HR', email: 'hr@ebims.io' },
];

export default function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const location = useLocation();
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'admin@ebims.io', password: 'Admin@123' },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await login(values.email, values.password);
      const to = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/';
      navigate(to, { replace: true });
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div className="relative grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary/90 via-accent/80 to-primary p-12 text-white lg:flex">
        <div className="absolute inset-0 bg-grid-faint bg-[size:32px_32px] opacity-20" />
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative flex items-center gap-3"
        >
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/15 backdrop-blur">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <span className="text-lg font-bold tracking-tight">EBIMS</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative max-w-md"
        >
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Enterprise Badge & Identity Management
          </h1>
          <p className="mt-4 text-white/80">
            Issue, verify, and govern every identity across your organisation — employees,
            contractors, and visitors — from one secure, audited platform.
          </p>
          <div className="mt-8 flex gap-6 text-sm text-white/70">
            <div><p className="text-2xl font-bold text-white">RBAC</p>Role-based access</div>
            <div><p className="text-2xl font-bold text-white">QR + PDF</p>Verifiable badges</div>
            <div><p className="text-2xl font-bold text-white">Audited</p>Full activity trail</div>
          </div>
        </motion.div>
        <p className="relative text-xs text-white/50">© {new Date().getFullYear()} Helix Global Corp · Internal use</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold">EBIMS</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
          <p className="mt-1 text-sm text-muted-foreground">Sign in to your identity workspace.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Email</label>
              <Input type="email" placeholder="you@company.com" {...register('email')} />
              {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Password</label>
              <div className="relative">
                <Input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-border/60 bg-secondary/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Demo accounts · password Admin@123
            </p>
            <div className="mt-2 space-y-1">
              {DEMO.map((d) => (
                <button
                  key={d.email}
                  onClick={() => {
                    setValue('email', d.email);
                    setValue('password', 'Admin@123');
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-secondary"
                >
                  <span className="font-medium">{d.role}</span>
                  <span className="font-mono text-xs text-muted-foreground">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
