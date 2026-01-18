import { api } from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  LoginCredentials,
  SignupData,
  AuthResponse,
  RefreshResponse,
} from "@/types/auth";

export interface OtpResponse {
  message: string;
  userId: string;
  expiresIn: number;
}

export interface VerifyOtpResponse {
  message: string;
  userId: string;
  role: "STUDENT" | "INSTRUCTOR";
  profileCompleted: boolean;
}

export interface StudentProfileData {
  userId: string;
  bio?: string;
  interests?: string[];
  educationLevel?: string;
  goals?: string;
}

export interface InstructorProfileData {
  userId: string;
  bio?: string;
  expertise?: string[];
  experience?: string;
  qualifications?: string;
  linkedinUrl?: string;
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials),

  signup: (data: SignupData) =>
    api.post<OtpResponse>(API_ENDPOINTS.AUTH.SIGNUP, data),

  verifyOtp: (data: { userId: string; otp: string }) =>
    api.post<VerifyOtpResponse>(API_ENDPOINTS.AUTH.VERIFY_OTP, data),

  resendOtp: (data: { userId: string }) =>
    api.post<OtpResponse>(API_ENDPOINTS.AUTH.RESEND_OTP, data),

  completeStudentProfile: (data: StudentProfileData) =>
    api.post<AuthResponse>(API_ENDPOINTS.AUTH.COMPLETE_PROFILE_STUDENT, data),

  completeInstructorProfile: (data: InstructorProfileData) =>
    api.post<{ message: string; enrollmentStatus: "PENDING" }>(
      API_ENDPOINTS.AUTH.COMPLETE_PROFILE_INSTRUCTOR,
      data
    ),

  refresh: (refreshToken: string) =>
    api.post<RefreshResponse>(API_ENDPOINTS.AUTH.REFRESH, { refreshToken }),

  logout: () => api.post<{ message: string }>(API_ENDPOINTS.AUTH.LOGOUT),
};
