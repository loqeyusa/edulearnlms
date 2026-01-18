export type UserRole = "STUDENT" | "INSTRUCTOR" | "ADMIN";

export type UserStatus = "ACTIVE" | "SUSPENDED" | "PENDING";
export type EnrollmentStatus = "PENDING" | "ENROLLED" | "REJECTED";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status?: UserStatus;
  enrollmentStatus?: EnrollmentStatus;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  fullName: string;
  role: "STUDENT" | "INSTRUCTOR";
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}
