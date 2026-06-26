import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { IdCard, Search, Filter, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { StatusPill } from '@/components/ui/badge-pill';
import { SkeletonRows } from '@/components/ui/skeleton';
import { fetchBadges } from '@/api/badgeApi';
import { formatDate } from '@/lib/utils';
import type { BadgeStatus } from '@/types';

const STATUS_FILTERS: (BadgeStatus | 'ALL')[] = ['ALL', 'ACTIVE', 'EXPIRED', 'LOST', 'DEACTIVATED'];

export default function BadgesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<BadgeStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['badges', { search, status, page }],
    queryFn: () =>
      fetchBadges({
        search: search || undefined,
        status: status === 'ALL' ? undefined : status,
        page,
        pageSize: 12,
      }),
    placeholderData: keepPreviousData,
  });

  const badges = data?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Badge Management"
        description="Issue, track, and govern every badge across the organisation."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by badge number or holder…"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border/60 bg-secondary/40 p-1">
          <Filter className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" />
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                status === s ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {s.toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-4">
            <SkeletonRows rows={8} />
          </div>
        ) : badges.length === 0 ? (
          <EmptyState icon={IdCard} title="No badges found" description="Try adjusting your search or filters." />
        ) : (
          <div className="divide-y divide-border/60">
            <div className="hidden grid-cols-12 gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid">
              <span className="col-span-4">Holder</span>
              <span className="col-span-3">Badge No.</span>
              <span className="col-span-2">Status</span>
              <span className="col-span-2">Expires</span>
              <span className="col-span-1" />
            </div>
            {badges.map((b, i) => (
              <motion.button
                key={b.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => navigate(`/badges/${b.id}`)}
                className="grid w-full grid-cols-12 items-center gap-4 px-5 py-3 text-left transition-colors hover:bg-secondary/50"
              >
                <div className="col-span-12 flex items-center gap-3 md:col-span-4">
                  <Avatar
                    src={b.employee?.photoUrl}
                    firstName={b.employee?.firstName}
                    lastName={b.employee?.lastName}
                    className="h-9 w-9"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {b.employee ? `${b.employee.firstName} ${b.employee.lastName}` : 'Unassigned'}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {b.employee?.jobTitle ?? b.type}
                    </p>
                  </div>
                </div>
                <span className="col-span-6 font-mono text-xs text-muted-foreground md:col-span-3">
                  {b.badgeNumber}
                </span>
                <div className="col-span-3 md:col-span-2">
                  <StatusPill status={b.status} />
                </div>
                <span className="col-span-2 text-sm text-muted-foreground">{formatDate(b.expiryDate)}</span>
                <ChevronRight className="col-span-1 ml-auto h-4 w-4 text-muted-foreground" />
              </motion.button>
            ))}
          </div>
        )}
      </Card>

      {data && data.meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {data.meta.page} of {data.meta.totalPages} · {data.meta.total} badges
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-border px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= data.meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-border px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
