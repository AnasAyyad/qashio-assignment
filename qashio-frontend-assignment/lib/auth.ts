import { apiRequest } from "./api";
import type {
  AuthResponse,
  AuthUser,
  LoginPayload,
  SignupPayload,
} from "@/app/types/auth";

export const login = (payload: LoginPayload) =>
  apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const signup = (payload: SignupPayload) =>
  apiRequest<AuthResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const getMe = () => apiRequest<AuthUser>("/auth/me");

export const logout = () =>
  apiRequest<{ success: boolean }>("/auth/logout", { method: "POST" });
