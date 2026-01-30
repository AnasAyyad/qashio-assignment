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
import { useSignupMutation } from '@/app/hooks/useAuthMutations';
import { useAuthStore } from '@/app/hooks/useAuthStore';
import { signupSchema } from '@/app/validators/authSchemas';
import { useEffect, useState } from 'react';
import type { InferType } from 'yup';
import { EyeIcon } from '@/app/components/icons';
import { getApiErrorMessage } from '@/app/utils/errors';

type SignupFormValues = InferType<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const signupMutation = useSignupMutation();
  const errorMessage = getApiErrorMessage(signupMutation.error);
  const user = useAuthStore((state) => state.user);
  const authChecked = useAuthStore((state) => state.authChecked);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: yupResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (authChecked && user) {
      router.replace('/transactions');
    }
  }, [authChecked, user, router]);

  const onSubmit = async (values: SignupFormValues) => {
    await signupMutation.mutateAsync(values);
    router.push('/transactions');
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Get started with smarter spend tracking in minutes."
    >
      <Stack component="form" spacing={2.5} onSubmit={handleSubmit(onSubmit)}>
        {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
        <Controller
          name="fullName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Full name"
              fullWidth
              error={Boolean(errors.fullName)}
              helperText={errors.fullName?.message}
            />
          )}
        />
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
        <Controller
          name="confirmPassword"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Confirm password"
              type={showConfirmPassword ? 'text' : 'password'}
              fullWidth
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      size="small"
                      aria-label="Toggle confirm password visibility"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      <EyeIcon open={showConfirmPassword} />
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
          disabled={signupMutation.isPending}
          sx={{ py: 1.4, borderRadius: 2.5, fontWeight: 600 }}
          startIcon={
            signupMutation.isPending ? (
              <CircularProgress size={18} color="inherit" />
            ) : undefined
          }
        >
          Create account
        </Button>
        <Divider />
        <Box textAlign="center">
          <Typography variant="body2" color="text.secondary">
            Already have an account?{' '}
            <Button
              component={Link}
              href="/login"
              variant="text"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Sign in
            </Button>
          </Typography>
        </Box>
      </Stack>
    </AuthShell>
  );
}
