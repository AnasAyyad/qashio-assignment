'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { getMe } from '@/lib/auth';
import { useAuthStore } from '@/app/hooks/useAuthStore';
import { useBudgetAlertsStream } from '@/app/hooks/useBudgetAlerts';
import type { ApiError } from '@/app/types/api';
import type { AuthBootstrapProps } from '@/app/types/ui';
import { isAuthRoute } from '@/app/utils/auth';

export default function AuthBootstrap({ onAuthError }: AuthBootstrapProps) {
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);
  const setAuthChecked = useAuthStore((state) => state.setAuthChecked);
  const user = useAuthStore((state) => state.user);
  const authChecked = useAuthStore((state) => state.authChecked);
  const pathname = usePathname();
  const skipMe = isAuthRoute(pathname);

  useBudgetAlertsStream({
    enabled: Boolean(user) && authChecked && !skipMe,
  });

  const { data, isSuccess, isError, error } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getMe,
    retry: false,
    enabled: !skipMe,
  });

  useEffect(() => {
    if (skipMe) {
      setAuthChecked(true);
    }
  }, [skipMe, setAuthChecked]);

  useEffect(() => {
    if (isSuccess && data) {
      setUser(data);
      setAuthChecked(true);
    }
  }, [isSuccess, data, setUser, setAuthChecked]);

  useEffect(() => {
    if (isError) {
      const apiError = error as ApiError | undefined;
      if (apiError?.statusCode === 401) {
        clearUser();
      }
      if (onAuthError) {
        onAuthError(error);
      }
      setAuthChecked(true);
    }
  }, [isError, error, clearUser, setAuthChecked, onAuthError]);

  return null;
}
