import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import { API_CONFIG, getApiUrl, API_ENDPOINTS } from "./config";
import type { ApiError } from "./types";
import type { RefreshResponse } from "@/types/auth";

const AUTH_STORAGE_KEY = "edulearn_auth";

interface StoredAuth {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  };
}

function getStoredAuth(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function setStoredAuth(auth: StoredAuth): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
}

function clearStoredAuth(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}> = [];

function processQueue(error: Error | null, token: string | null): void {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
}

const apiClient: AxiosInstance = axios.create({
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const auth = getStoredAuth();
    if (auth?.accessToken) {
      config.headers.Authorization = `Bearer ${auth.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      const auth = getStoredAuth();

      if (!auth?.refreshToken) {
        clearStoredAuth();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("auth:logout"));
        }
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshUrl = getApiUrl(API_ENDPOINTS.AUTH.REFRESH);
        const response = await axios.post<RefreshResponse>(refreshUrl, {
          refreshToken: auth.refreshToken,
        });

        const { accessToken, refreshToken } = response.data;

        setStoredAuth({
          ...auth,
          accessToken,
          refreshToken,
        });

        processQueue(null, accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as Error, null);
        clearStoredAuth();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("auth:logout"));
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response?.status === 403) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("auth:forbidden", {
            detail: { message: error.response.data?.message || "Access denied" },
          })
        );
      }
    }

    if (error.response?.status === 500) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("api:error", {
            detail: {
              status: 500,
              message: "Server error. Please try again later.",
            },
          })
        );
      }
    }

    return Promise.reject(error);
  }
);

export const api = {
  get: <T>(endpoint: string, params?: Record<string, unknown>) =>
    apiClient.get<T>(getApiUrl(endpoint), { params }),

  post: <T>(endpoint: string, data?: unknown, config?: any) =>
    apiClient.post<T>(getApiUrl(endpoint), data, config),

  put: <T>(endpoint: string, data?: unknown) =>
    apiClient.put<T>(getApiUrl(endpoint), data),

  patch: <T>(endpoint: string, data?: unknown) =>
    apiClient.patch<T>(getApiUrl(endpoint), data),

  delete: <T>(endpoint: string, data?: unknown) =>
    apiClient.delete<T>(getApiUrl(endpoint), { data }),
};

export { apiClient, getStoredAuth, setStoredAuth, clearStoredAuth };
