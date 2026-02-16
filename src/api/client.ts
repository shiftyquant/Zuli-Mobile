import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { ENV } from "@/src/config/env";
import { useAuthStore } from "@/src/store/authStore";

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
  timeout: 10000,
});

// ── Request interceptor: attach access token ──
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: refresh on 401 ──

const AUTH_ENDPOINTS = ["/auth/login", "/auth/refresh"];

let isRefreshing = false;
let pendingQueue: {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}[] = [];

function processQueue(error: unknown, token: string | null) {
  pendingQueue.forEach((p) => {
    if (error) {
      p.reject(error);
    } else {
      p.resolve(token!);
    }
  });
  pendingQueue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Don't intercept auth endpoints or already-retried requests
    if (
      !originalRequest ||
      originalRequest._retry ||
      AUTH_ENDPOINTS.some((ep) => originalRequest.url?.includes(ep))
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // If a refresh is already in progress, queue this request
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = useAuthStore.getState().refreshToken;

    if (!refreshToken) {
      isRefreshing = false;
      processQueue(error, null);
      await useAuthStore.getState().logout();
      return Promise.reject(error);
    }

    try {
      // Inline refresh call to avoid circular import with features/auth/api
      // API contract: request/response use snake_case; we keep camelCase internally
      const { data } = await apiClient.post<{ access_token: string }>(
        "/auth/refresh",
        { refresh_token: refreshToken }
      );

      const accessToken = data.access_token;
      useAuthStore.getState().updateAccessToken(accessToken);

      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      processQueue(null, accessToken);

      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      await useAuthStore.getState().logout();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
