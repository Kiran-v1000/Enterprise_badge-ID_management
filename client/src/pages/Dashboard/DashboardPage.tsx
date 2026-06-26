import { useQuery } from '@tanstack/react-query';
import {
  IdCard,
  CalendarX,
  ShieldX,
  HardHat,
  UserCheck,
  Inbox,
  Clock,
  TriangleAlert,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { KpiCard } from '@/components/common/KpiCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SkeletonCard, Skeleton } from '@/components/ui/skeleton';
import { fetchDashboardSummary } from '@/api/dashboardApi';
import { useAuthStore } from '@/store/authStore';
import {
  ChartLegend,
  DepartmentBar,
  DistributionPie,
  IssuanceTrendChart,
} from './charts';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
  });

  const kpis = data?.kpis;

  const cards = [
    { label: 'Active Badges', value: kpis?.activeBadges ?? 0, icon: IdCard, tone: 'success' as const },
    { label: 'Expired Badges', value: kpis?.expiredBadges ?? 0, icon: CalendarX, tone: 'warning' as const },
    { label: 'Lost / Stolen', value: kpis?.lostBadges ?? 0, icon: ShieldX, tone: 'danger' as const },
    { label: 'Contractors', value: kpis?.contractors ?? 0, icon: HardHat, tone: 'accent' as const },
    { label: 'Visitors Today', value: kpis?.visitorsToday ?? 0, icon: UserCheck, tone: 'primary' as const },
    { label: 'Badge Requests', value: kpis?.badgeRequests ?? 0, icon: Inbox, tone: 'primary' as const },
    { label: 'Pending Approvals', value: kpis?.pendingApprovals ?? 0, icon: Clock, tone: 'warning' as const },
    { label: 'Access Violations', value: kpis?.accessViolations ?? 0, icon: TriangleAlert, tone: 'danger' as const },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.firstName ?? ''}`}
        description="Real-time identity and badge operations across the organisation."
      />

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          : cards.map((c, i) => <KpiCard key={c.label} {...c} delay={i * 0.05} />)}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Badge Issuance</CardTitle>
            <CardDescription>Trailing 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <IssuanceTrendChart data={data!.issuanceTrend} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Badge Status</CardTitle>
            <CardDescription>Distribution by state</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <>
                <DistributionPie data={data!.statusDistribution} />
                <ChartLegend data={data!.statusDistribution} />
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Department Analytics</CardTitle>
            <CardDescription>Headcount by department</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-[260px] w-full" /> : <DepartmentBar data={data!.departments} />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Badge Types</CardTitle>
            <CardDescription>Issued by category</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <>
                <DistributionPie data={data!.typeDistribution} />
                <ChartLegend data={data!.typeDistribution} />
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
