import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_SERVER_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  },
  withCredentials: true
});

export class ApiError extends Error {
  status: number;
  code?: string;
  retryAfter?: number;
  constructor(status: number, message: string, code?: string, retryAfter?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

// src/lib/authRefresh.ts

type QueueEntry = {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
};

let isRefreshing = false;
let requestQueue: QueueEntry[] = [];

const REFRESH_ENDPOINT = 'api/auth/refresh';

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status !== 401) return Promise.reject(error);
    if (originalRequest._retry) return Promise.reject(error);
    if (originalRequest.url?.includes(REFRESH_ENDPOINT)) {
      window.dispatchEvent(new Event('auth:session-expired'));
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // Already refreshing? Queue and wait.
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        requestQueue.push({
          resolve: () => resolve(apiClient(originalRequest)),
          reject,                      // ← store reject too
        });
      });
    }

    isRefreshing = true;
    try {
      await axios.post(
        `${apiClient.defaults.baseURL}${REFRESH_ENDPOINT}`,
        {},
        { withCredentials: true }
      );

      isRefreshing = false;
      const queue = requestQueue;
      requestQueue = [];
      queue.forEach((entry) => entry.resolve(undefined));   // ← resolve all

      return apiClient(originalRequest);
    } catch (refreshError) {
      isRefreshing = false;
      const queue = requestQueue;
      requestQueue = [];
      queue.forEach((entry) => entry.reject(refreshError)); // ← reject all

      window.dispatchEvent(new Event('auth:session-expired'));
      return Promise.reject(refreshError);
    }
  }
);