'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import AuthShell from '@/app/components/AuthShell';
import { useLoginMutation } from '@/app/hooks/useAuthMutations';
import { useAuthStore } from '@/app/hooks/useAuthStore';
import { loginSchema } from '@/app/validators/authSchemas';
import { useEffect, useState } from 'react';
import type { InferType } from 'yup';
import { EyeIcon } from '@/app/components/icons';
import { getApiErrorMessage } from '@/app/utils/errors';

type LoginFormValues = InferType<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const loginMutation = useLoginMutation();
  const errorMessage = getApiErrorMessage(loginMutation.error);
  const user = useAuthStore((state) => state.user);
  const authChecked = useAuthStore((state) => state.authChecked);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (authChecked && user) {
      router.replace('/transactions');
    }
  }, [authChecked, user, router]);

  const onSubmit = async (values: LoginFormValues) => {
    await loginMutation.mutateAsync(values);
    router.push('/transactions');
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your transactions and budgets."
    >
      <Stack component="form" spacing={2.5} onSubmit={handleSubmit(onSubmit)}>
        {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Email"
              type="email"
              fullWidth
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />
          )}
        />
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      size="small"
                      aria-label="Toggle password visibility"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      <EyeIcon open={showPassword} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          )}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loginMutation.isPending}
          sx={{ py: 1.4, borderRadius: 2.5, fontWeight: 600 }}
          startIcon={
            loginMutation.isPending ? (
              <CircularProgress size={18} color="inherit" />
            ) : undefined
          }
        >
          Sign in
        </Button>
        <Divider />
        <Box textAlign="center">
          <Typography variant="body2" color="text.secondary">
            New to Qashio?{' '}
            <Button
              component={Link}
              href="/signup"
              variant="text"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Create an account
            </Button>
          </Typography>
        </Box>
      </Stack>
    </AuthShell>
  );
}
