import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HardHat, Search, Plus, IdCard, Building2, CalendarClock, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Pill } from '@/components/ui/badge-pill';
import { Modal } from '@/components/ui/modal';
import { SkeletonRows } from '@/components/ui/skeleton';
import {
  createContractor,
  deleteContractor,
  fetchContractors,
  issueContractorBadge,
} from '@/api/contractorApi';
import { extractError } from '@/api/axios';
import { useAuthStore } from '@/store/authStore';
import { daysUntil, formatDate } from '@/lib/utils';

const FILTERS = ['all', 'active', 'expiring', 'expired'] as const;
type Filter = (typeof FILTERS)[number];

const schema = z.object({
  contractorCode: z.string().min(2, 'Required'),
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  vendorName: z.string().min(1, 'Required'),
  email: z.string().email().optional().or(z.literal('')),
  contractStart: z.string().min(1, 'Required'),
  contractEnd: z.string().min(1, 'Required'),
});
type FormValues = z.infer<typeof schema>;

function expiryPill(contractEnd: string) {
  const days = daysUntil(contractEnd);
  if (days < 0) return <Pill tone="danger">Expired</Pill>;
  if (days <= 30) return <Pill tone="warning">{days}d left</Pill>;
  return <Pill tone="success">Active</Pill>;
}

export default function ContractorsPage() {
  const qc = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['contractors', { search, filter }],
    queryFn: () =>
      fetchContractors({
        search: search || undefined,
        status: filter === 'all' ? undefined : filter,
        pageSize: 24,
      }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['contractors'] });
    qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
  };

  const createMut = useMutation({
    mutationFn: (v: FormValues) =>
      createContractor({
        ...v,
        email: v.email || undefined,
        contractStart: new Date(v.contractStart).toISOString(),
        contractEnd: new Date(v.contractEnd).toISOString(),
      }),
    onSuccess: () => {
      toast.success('Contractor added');
      setOpen(false);
      reset();
      refresh();
    },
    onError: (e) => toast.error(extractError(e)),
  });

  const issueMut = useMutation({
    mutationFn: (id: string) => issueContractorBadge(id),
    onSuccess: () => {
      toast.success('Temporary badge issued');
      refresh();
      qc.invalidateQueries({ queryKey: ['badges'] });
    },
    onError: (e) => toast.error(extractError(e)),
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => deleteContractor(id),
    onSuccess: () => {
      toast.success('Contractor deactivated');
      refresh();
    },
    onError: (e) => toast.error(extractError(e)),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const contractors = data?.items ?? [];
  const canManage = hasPermission('contractor:create');
  const canIssue = hasPermission('badge:create');

  return (
    <div>
      <PageHeader
        title="Contractor Management"
        description="Vendors, contract durations, and temporary badges with auto-expiry."
        actions={
          canManage && (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> New contractor
            </Button>
          )
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, vendor, or code…"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border/60 bg-secondary/40 p-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <SkeletonRows rows={6} />
      ) : contractors.length === 0 ? (
        <EmptyState icon={HardHat} title="No contractors found" description="Add a contractor to issue temporary badges." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {contractors.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className="flex h-full flex-col p-4">
                <div className="flex items-center gap-3">
                  <Avatar firstName={c.firstName} lastName={c.lastName} className="h-11 w-11" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {c.firstName} {c.lastName}
                    </p>
                    <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3" /> {c.vendorName}
                    </p>
                  </div>
                  {expiryPill(c.contractEnd)}
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarClock className="h-3.5 w-3.5" />
                  {formatDate(c.contractStart)} → {formatDate(c.contractEnd)}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <IdCard className="h-3.5 w-3.5" /> {c.badges?.length ?? 0} badge(s)
                  </span>
                  <div className="ml-auto flex gap-1">
                    {canIssue && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={issueMut.isPending || daysUntil(c.contractEnd) < 0}
                        onClick={() => issueMut.mutate(c.id)}
                      >
                        <Plus className="h-3.5 w-3.5" /> Badge
                      </Button>
                    )}
                    {canManage && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        disabled={removeMut.isPending}
                        onClick={() => removeMut.mutate(c.id)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New contractor" description="Create a vendor contractor and set their contract window.">
        <form onSubmit={handleSubmit((v) => createMut.mutate(v))} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" error={errors.firstName?.message}>
              <Input {...register('firstName')} />
            </Field>
            <Field label="Last name" error={errors.lastName?.message}>
              <Input {...register('lastName')} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Contractor code" error={errors.contractorCode?.message}>
              <Input placeholder="CON-2002" {...register('contractorCode')} />
            </Field>
            <Field label="Vendor" error={errors.vendorName?.message}>
              <Input {...register('vendorName')} />
            </Field>
          </div>
          <Field label="Email (optional)" error={errors.email?.message}>
            <Input type="email" {...register('email')} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Contract start" error={errors.contractStart?.message}>
              <Input type="date" {...register('contractStart')} />
            </Field>
            <Field label="Contract end" error={errors.contractEnd?.message}>
              <Input type="date" {...register('contractEnd')} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMut.isPending}>
              {createMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Create contractor
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
