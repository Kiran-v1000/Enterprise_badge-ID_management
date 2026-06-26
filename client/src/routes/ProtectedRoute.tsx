import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { FullScreenLoader } from '@/components/common/FullScreenLoader';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, accessToken, refresh } = useAuthStore();
  const [checking, setChecking] = useState(!accessToken);
  const location = useLocation();

  useEffect(() => {
    // If we have a persisted user but no live token (e.g. after reload), try a silent refresh.
    if (user && !accessToken) {
      refresh().finally(() => setChecking(false));
    } else {
      setChecking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (checking) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <>{children}</>;
}
