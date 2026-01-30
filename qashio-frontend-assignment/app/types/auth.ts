export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  confirmPassword: string;
  fullName?: string;
}

export interface AuthResponse {
  user: AuthUser;
}

export interface AuthState {
  user: AuthUser | null;
  authChecked: boolean;
  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  setAuthChecked: (value: boolean) => void;
}
