import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Printer,
  RefreshCw,
  Ban,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Building2,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { StatusPill } from '@/components/ui/badge-pill';
import { Skeleton } from '@/components/ui/skeleton';
import {
  badgePdfUrl,
  changeBadgeStatus,
  fetchBadge,
  fetchBadgeArtifacts,
  reissueBadge,
} from '@/api/badgeApi';
import { extractError } from '@/api/axios';
import { formatDate } from '@/lib/utils';
import type { BadgeStatus } from '@/types';

export default function BadgeDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: badge, isLoading } = useQuery({
    queryKey: ['badge', id],
    queryFn: () => fetchBadge(id),
  });
  const { data: artifacts } = useQuery({
    queryKey: ['badge-artifacts', id],
    queryFn: () => fetchBadgeArtifacts(id),
    enabled: !!badge,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['badge', id] });
    qc.invalidateQueries({ queryKey: ['badges'] });
  };

  const statusMutation = useMutation({
    mutationFn: (status: BadgeStatus) => changeBadgeStatus(id, status),
    onSuccess: (_, status) => {
      toast.success(`Badge marked ${status.toLowerCase()}`);
      invalidate();
    },
    onError: (e) => toast.error(extractError(e)),
  });

  const reissueMutation = useMutation({
    mutationFn: () => reissueBadge(id),
    onSuccess: (fresh) => {
      toast.success('Badge reissued');
      invalidate();
      navigate(`/badges/${fresh.id}`);
    },
    onError: (e) => toast.error(extractError(e)),
  });

  if (isLoading || !badge) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-1" />
          <Skeleton className="h-96 lg:col-span-2" />
        </div>
      </div>
    );
  }

  const holderName = badge.employee
    ? `${badge.employee.firstName} ${badge.employee.lastName}`
    : 'Unassigned';

  return (
    <div>
      <button
        onClick={() => navigate('/badges')}
        className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to badges
      </button>

      <PageHeader
        title={holderName}
        description={`Badge ${badge.badgeNumber}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <a href={badgePdfUrl(badge.id)} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">
                <Printer className="h-4 w-4" /> Print PDF
              </Button>
            </a>
            <Button
              variant="outline"
              size="sm"
              onClick={() => reissueMutation.mutate()}
              disabled={reissueMutation.isPending}
            >
              <RefreshCw className="h-4 w-4" /> Reissue
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Badge visual */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-1">
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-br from-primary via-accent to-primary p-6 text-white">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold tracking-tight">EBIMS</span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase">
                  {badge.type}
                </span>
              </div>
              <div className="mt-6 flex flex-col items-center">
                <Avatar
                  src={badge.employee?.photoUrl}
                  firstName={badge.employee?.firstName}
                  lastName={badge.employee?.lastName}
                  className="h-24 w-24 ring-4 ring-white/40"
                />
                <h3 className="mt-3 text-lg font-bold">{holderName}</h3>
                <p className="text-sm text-white/80">{badge.employee?.jobTitle ?? '—'}</p>
                {badge.employee?.department?.name && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-white/70">
                    <Building2 className="h-3 w-3" /> {badge.employee.department.name}
                  </p>
                )}
              </div>
            </div>
            <CardContent className="flex flex-col items-center pt-6">
              {artifacts?.qr ? (
                <img src={artifacts.qr} alt="Badge QR" className="h-40 w-40 rounded-lg" />
              ) : (
                <Skeleton className="h-40 w-40" />
              )}
              <p className="mt-3 font-mono text-xs text-muted-foreground">{badge.badgeNumber}</p>
              {artifacts?.barcode && (
                <img src={artifacts.barcode} alt="Barcode" className="mt-3 h-12 w-full object-contain" />
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Details + actions + timeline */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Badge Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Detail label="Status">
                <StatusPill status={badge.status} />
              </Detail>
              <Detail label="Type">{badge.type}</Detail>
              <Detail label="Reissues">{badge.reissueCount}</Detail>
              <Detail label="Issued">{formatDate(badge.issueDate)}</Detail>
              <Detail label="Expires">{formatDate(badge.expiryDate)}</Detail>
              <Detail label="Employee Code">{badge.employee?.employeeCode ?? '—'}</Detail>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lifecycle Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={badge.status === 'ACTIVE' || statusMutation.isPending}
                onClick={() => statusMutation.mutate('ACTIVE')}
              >
                <CheckCircle2 className="h-4 w-4 text-success" /> Activate
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={badge.status === 'DEACTIVATED' || statusMutation.isPending}
                onClick={() => statusMutation.mutate('DEACTIVATED')}
              >
                <Ban className="h-4 w-4 text-muted-foreground" /> Deactivate
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={badge.status === 'LOST' || statusMutation.isPending}
                onClick={() => statusMutation.mutate('LOST')}
              >
                <ShieldAlert className="h-4 w-4 text-warning" /> Report Lost
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={badge.status === 'REVOKED' || statusMutation.isPending}
                onClick={() => statusMutation.mutate('REVOKED')}
              >
                <Ban className="h-4 w-4" /> Revoke
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Badge Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative space-y-4 border-l border-border/70 pl-6">
                {(badge.history ?? []).map((h) => (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[27px] grid h-5 w-5 place-items-center rounded-full bg-primary/15 ring-4 ring-card">
                      <Clock className="h-3 w-3 text-primary" />
                    </span>
                    <p className="text-sm font-medium">{h.action.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(h.createdAt)}
                      {h.notes ? ` · ${h.notes}` : ''}
                    </p>
                  </li>
                ))}
                {(badge.history ?? []).length === 0 && (
                  <li className="text-sm text-muted-foreground">No history yet.</li>
                )}
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm font-medium">{children}</div>
    </div>
  );
}
