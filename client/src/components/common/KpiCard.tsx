import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';

interface KpiCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'accent';
  delay?: number;
  hint?: string;
}

const TONES: Record<NonNullable<KpiCardProps['tone']>, string> = {
  primary: 'from-primary/20 to-primary/5 text-primary',
  success: 'from-success/20 to-success/5 text-success',
  warning: 'from-warning/20 to-warning/5 text-warning',
  danger: 'from-destructive/20 to-destructive/5 text-destructive',
  accent: 'from-accent/20 to-accent/5 text-accent',
};

export function KpiCard({ label, value, icon: Icon, tone = 'primary', delay = 0, hint }: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="card-surface group relative overflow-hidden p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <motion.p
            key={value}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-2 text-3xl font-bold tracking-tight"
          >
            {formatNumber(value)}
          </motion.p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className={cn('grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br', TONES[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-30 group-hover:from-primary group-hover:to-accent" />
    </motion.div>
  );
}
