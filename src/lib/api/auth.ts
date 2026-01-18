import { api } from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  LoginCredentials,
  SignupData,
  AuthResponse,
  RefreshResponse,
} from "@/types/auth";

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials),

  signup: (data: SignupData) =>
    api.post<{ message: string; userId: string }>(
      API_ENDPOINTS.AUTH.SIGNUP,
      data
    ),

  refresh: (refreshToken: string) =>
    api.post<RefreshResponse>(API_ENDPOINTS.AUTH.REFRESH, { refreshToken }),

  logout: () => api.post<{ message: string }>(API_ENDPOINTS.AUTH.LOGOUT),
};
