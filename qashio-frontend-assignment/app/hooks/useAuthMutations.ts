'use client';

import { useMutation } from '@tanstack/react-query';
import { login, signup } from '@/lib/auth';
import type { LoginPayload, SignupPayload } from '@/app/types/auth';
import { useAuthStore } from './useAuthStore';

export const useLoginMutation = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const setAuthChecked = useAuthStore((state) => state.setAuthChecked);

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: (data) => {
      setUser(data.user);
      setAuthChecked(true);
    },
  });
};

export const useSignupMutation = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const setAuthChecked = useAuthStore((state) => state.setAuthChecked);

  return useMutation({
    mutationFn: (payload: SignupPayload) => signup(payload),
    onSuccess: (data) => {
      setUser(data.user);
      setAuthChecked(true);
    },
  });
};
