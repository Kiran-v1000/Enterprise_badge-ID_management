import {
  LayoutDashboard,
  IdCard,
  Users,
  HardHat,
  UserCheck,
  GitPullRequestArrow,
  Printer,
  DoorOpen,
  ScanLine,
  ShieldAlert,
  FileBarChart,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  permission?: string;
  badge?: string;
  /** false when the target module is scaffolded but not yet built */
  ready?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', to: '/', icon: LayoutDashboard, permission: 'dashboard:read', ready: true }],
  },
  {
    title: 'Identity',
    items: [
      { label: 'Badges', to: '/badges', icon: IdCard, permission: 'badge:read', ready: true },
      { label: 'Employees', to: '/employees', icon: Users, permission: 'employee:read', ready: true },
      { label: 'Verify', to: '/verify', icon: ScanLine, ready: true },
      { label: 'Contractors', to: '/contractors', icon: HardHat, permission: 'contractor:read', ready: true },
      { label: 'Visitors', to: '/visitors', icon: UserCheck, permission: 'visitor:read' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Approvals', to: '/approvals', icon: GitPullRequestArrow },
      { label: 'Printing', to: '/printing', icon: Printer, permission: 'badge:print' },
      { label: 'Access', to: '/access', icon: DoorOpen },
      { label: 'Security', to: '/security', icon: ShieldAlert },
    ],
  },
  {
    title: 'Insights',
    items: [
      { label: 'Reports', to: '/reports', icon: FileBarChart, permission: 'report:read' },
      { label: 'Administration', to: '/admin', icon: Settings, permission: 'admin:manage' },
    ],
  },
];
