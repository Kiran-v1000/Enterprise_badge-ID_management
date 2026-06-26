import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Users, Search, IdCard, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Pill } from '@/components/ui/badge-pill';
import { SkeletonRows } from '@/components/ui/skeleton';
import { fetchEmployees } from '@/api/employeeApi';
import { createBadge } from '@/api/badgeApi';
import { extractError } from '@/api/axios';
import { useAuthStore } from '@/store/authStore';

export default function EmployeesPage() {
  const qc = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['employees', { search, page }],
    queryFn: () => fetchEmployees({ search: search || undefined, page, pageSize: 12 }),
    placeholderData: keepPreviousData,
  });

  const issueBadge = useMutation({
    mutationFn: (employeeId: string) => createBadge({ employeeId, type: 'EMPLOYEE' }),
    onSuccess: () => {
      toast.success('Badge issued');
      qc.invalidateQueries({ queryKey: ['badges'] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
    onError: (e) => toast.error(extractError(e)),
  });

  const employees = data?.items ?? [];
  const canIssue = hasPermission('badge:create');

  return (
    <div>
      <PageHeader
        title="Employees"
        description="Directory of people and their badge eligibility."
      />

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name, code, or email…"
          className="pl-9"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          <div className="sm:col-span-2 xl:col-span-3">
            <SkeletonRows rows={6} />
          </div>
        ) : employees.length === 0 ? (
          <div className="sm:col-span-2 xl:col-span-3">
            <EmptyState icon={Users} title="No employees found" description="Adjust your search to find people." />
          </div>
        ) : (
          employees.map((e, i) => (
            <motion.div
              key={e.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className="flex h-full flex-col p-4">
                <div className="flex items-center gap-3">
                  <Avatar src={e.photoUrl} firstName={e.firstName} lastName={e.lastName} className="h-12 w-12" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {e.firstName} {e.lastName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{e.jobTitle ?? '—'}</p>
                  </div>
                  {e.isActive ? (
                    <Pill tone="success">Active</Pill>
                  ) : (
                    <Pill tone="neutral">Inactive</Pill>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-mono">{e.employeeCode}</span>
                  {e.department && <span>{e.department.name}</span>}
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <IdCard className="h-3.5 w-3.5" /> {e.badges?.length ?? 0} badge(s)
                  </span>
                  {canIssue && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto"
                      disabled={issueBadge.isPending}
                      onClick={() => issueBadge.mutate(e.id)}
                    >
                      <Plus className="h-3.5 w-3.5" /> Issue badge
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {data && data.meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2 text-sm">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-border px-3 py-1.5 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-2 text-muted-foreground">
            {data.meta.page} / {data.meta.totalPages}
          </span>
          <button
            disabled={page >= data.meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-border px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
