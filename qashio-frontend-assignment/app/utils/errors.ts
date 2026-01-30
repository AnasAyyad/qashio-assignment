import type { ApiError } from '@/app/types/api';

export const getApiErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
) => {
  if (!error) return null;
  const apiError = error as ApiError;
  if (Array.isArray(apiError.message)) {
    return apiError.message.join(', ');
  }
  if (typeof apiError.message === 'string') {
    return apiError.message;
  }
  return fallback;
};
