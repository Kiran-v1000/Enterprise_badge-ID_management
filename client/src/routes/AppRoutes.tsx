import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { FullScreenLoader } from '@/components/common/FullScreenLoader';
import { ComingSoon } from '@/pages/ComingSoon';

const LoginPage = lazy(() => import('@/pages/Login/LoginPage'));
const DashboardPage = lazy(() => import('@/pages/Dashboard/DashboardPage'));
const EmployeesPage = lazy(() => import('@/pages/Employees/EmployeesPage'));
const BadgesPage = lazy(() => import('@/pages/Badges/BadgesPage'));
const BadgeDetailPage = lazy(() => import('@/pages/Badges/BadgeDetailPage'));
const VerifyPage = lazy(() => import('@/pages/Verify/VerifyPage'));
const ContractorsPage = lazy(() => import('@/pages/Contractors/ContractorsPage'));

export function AppRoutes() {
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/badges" element={<BadgesPage />} />
          <Route path="/badges/:id" element={<BadgeDetailPage />} />
          <Route path="/verify" element={<VerifyPage />} />

          {/* Scaffolded modules — same shell, ready for build-out */}
          <Route path="/contractors" element={<ContractorsPage />} />
          <Route path="/visitors" element={<ComingSoon title="Visitor Management" />} />
          <Route path="/approvals" element={<ComingSoon title="Badge Approval Workflow" />} />
          <Route path="/printing" element={<ComingSoon title="Badge Printing Center" />} />
          <Route path="/access" element={<ComingSoon title="Access Management" />} />
          <Route path="/security" element={<ComingSoon title="Security Module" />} />
          <Route path="/reports" element={<ComingSoon title="Reports" />} />
          <Route path="/admin" element={<ComingSoon title="Administration" />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
