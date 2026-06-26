export type BadgeType = 'EMPLOYEE' | 'CONTRACTOR' | 'VISITOR' | 'TEMPORARY';
export type BadgeStatus =
  | 'ACTIVE'
  | 'EXPIRED'
  | 'LOST'
  | 'STOLEN'
  | 'DEACTIVATED'
  | 'PENDING'
  | 'REVOKED';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  role: string;
  roleLabel: string;
  permissions: string[];
}

export interface Department {
  id: string;
  name: string;
  code: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  jobTitle?: string | null;
  employmentType: string;
  photoUrl?: string | null;
  isActive: boolean;
  department?: Department | null;
  badges?: Badge[];
  createdAt: string;
}

export interface BadgeHolder {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode?: string;
  jobTitle?: string | null;
  photoUrl?: string | null;
  department?: { name: string } | null;
}

export interface Badge {
  id: string;
  badgeNumber: string;
  type: BadgeType;
  status: BadgeStatus;
  qrPayload: string;
  barcodeValue?: string | null;
  issueDate: string;
  expiryDate: string;
  reissueCount: number;
  employee?: BadgeHolder | null;
  contractor?: { id: string; firstName: string; lastName: string; vendorName: string } | null;
  visitor?: { id: string; firstName: string; lastName: string; company?: string } | null;
  history?: BadgeHistoryEntry[];
}

export interface BadgeHistoryEntry {
  id: string;
  action: string;
  fromStatus?: BadgeStatus | null;
  toStatus?: BadgeStatus | null;
  notes?: string | null;
  createdAt: string;
}

export interface Contractor {
  id: string;
  contractorCode: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  vendorName: string;
  contractStart: string;
  contractEnd: string;
  isActive: boolean;
  badges?: Badge[];
  createdAt: string;
}

export interface DashboardKpis {
  activeBadges: number;
  expiredBadges: number;
  lostBadges: number;
  contractors: number;
  visitorsToday: number;
  badgeRequests: number;
  pendingApprovals: number;
  accessViolations: number;
  employeeBadges: number;
}

export interface DashboardSummary {
  kpis: DashboardKpis;
  statusDistribution: { name: string; value: number }[];
  typeDistribution: { name: string; value: number }[];
  issuanceTrend: { month: string; count: number }[];
  departments: { name: string; employees: number }[];
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}
