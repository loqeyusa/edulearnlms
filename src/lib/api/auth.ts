import { api } from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  LoginCredentials,
  SignupData,
  AuthResponse,
  RefreshResponse,
  AuthStatusFlags,
} from "@/types/auth";

export interface OtpResponse {
  message: string;
  userId: string;
  expiresIn: number;
}

export interface VerifyOtpResponse extends AuthStatusFlags {
  message: string;
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: "STUDENT" | "INSTRUCTOR";
  };
}

export interface StudentProfileData {
  bio?: string;
  interests?: string[];
  educationLevel?: string;
  goals?: string;
}

export interface InstructorProfileData {
  bio: string;
  expertise: string[];
  experience?: string;
  qualifications?: string;
  linkedinUrl?: string;
}

export interface ProfileCompleteResponse extends AuthStatusFlags {
  message: string;
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: "STUDENT" | "INSTRUCTOR";
    status: string;
  };
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials),

  signup: (data: SignupData) =>
    api.post<OtpResponse>(API_ENDPOINTS.AUTH.SIGNUP, data),

  verifyOtp: (data: { email: string; code: string }) =>
    api.post<VerifyOtpResponse>(API_ENDPOINTS.AUTH.VERIFY_OTP, data),

  resendOtp: (data: { email: string }) =>
    api.post<OtpResponse>(API_ENDPOINTS.AUTH.RESEND_OTP, data),

  completeStudentProfile: (data: StudentProfileData) =>
    api.post<ProfileCompleteResponse>(API_ENDPOINTS.AUTH.COMPLETE_PROFILE_STUDENT, data),

  completeInstructorProfile: (data: InstructorProfileData) =>
    api.post<ProfileCompleteResponse>(API_ENDPOINTS.AUTH.COMPLETE_PROFILE_INSTRUCTOR, data),

  refresh: (refreshToken: string) =>
    api.post<RefreshResponse>(API_ENDPOINTS.AUTH.REFRESH, { refreshToken }),

  logout: () => api.post<{ message: string }>(API_ENDPOINTS.AUTH.LOGOUT),
};
