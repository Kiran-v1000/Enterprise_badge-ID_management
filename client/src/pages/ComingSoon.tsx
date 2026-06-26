import { Construction } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';

export function ComingSoon({ title }: { title: string }) {
  return (
    <div>
      <PageHeader title={title} description="This module is scaffolded and on the delivery roadmap." />
      <EmptyState
        icon={Construction}
        title={`${title} is coming soon`}
        description="The architecture, routing, and design system are wired. Backend services and screens for this module drop into the same layered pattern as Badges & Employees."
      />
    </div>
  );
}
