import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import type { BadgeStatus } from '@/types';

const pill = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
  {
    variants: {
      tone: {
        neutral: 'bg-muted text-muted-foreground ring-border',
        success: 'bg-success/15 text-success ring-success/30',
        warning: 'bg-warning/15 text-warning ring-warning/30',
        danger: 'bg-destructive/15 text-destructive ring-destructive/30',
        info: 'bg-primary/15 text-primary ring-primary/30',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

export type PillTone = NonNullable<VariantProps<typeof pill>['tone']>;

export function Pill({
  tone,
  className,
  children,
}: {
  tone?: PillTone;
  className?: string;
  children: React.ReactNode;
}) {
  return <span className={cn(pill({ tone }), className)}>{children}</span>;
}

const STATUS_TONE: Record<BadgeStatus, PillTone> = {
  ACTIVE: 'success',
  PENDING: 'info',
  EXPIRED: 'warning',
  LOST: 'danger',
  STOLEN: 'danger',
  REVOKED: 'danger',
  DEACTIVATED: 'neutral',
};

export function StatusPill({ status }: { status: BadgeStatus }) {
  return (
    <Pill tone={STATUS_TONE[status]}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </Pill>
  );
}
