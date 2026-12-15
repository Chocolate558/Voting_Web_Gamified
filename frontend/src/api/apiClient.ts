import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";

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

async function normalize(err: unknown): Promise<ApiError> {
  if (axios.isAxiosError(err)) {
    const e = err as AxiosError;

    if (e.code === "ECONNABORTED" || e.code === "ETIMEDOUT" || !e.response) {
      return new ApiError(0, "Network error. Check your connection and try again.");
    }

    let data: any = e.response.data;

    // The request asked for a blob — parse JSON error bodies back
    if (data instanceof Blob && data.type.includes("application/json")) {
      try {
        data = JSON.parse(await data.text());
      } catch {
        /* leave as-is */
      }
    }

    return new ApiError(
      e.response.status,
      data?.message ?? "Request failed.",
      data?.code,
      data?.retryAfter
    );
  }

  return new ApiError(0, "Something went wrong. Please try again.");
}

export async function request<T>(
  fn: () => Promise<AxiosResponse<T>>
): Promise<AxiosResponse<T>> {
  try { return await fn(); }
  catch (e) { throw normalize(e); }
}

type QueueEntry = {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
};

let isRefreshing = false;
let requestQueue: QueueEntry[] = [];

const REFRESH_ENDPOINT = 'api/auth/refresh';
const NO_REFRESH_ENDPOINTS = ["api/auth/login", "api/auth/refresh", "api/auth/logout"];

/**
 * Convert any AxiosError into an ApiError whose `.message` is the server's
 * message (when present), falling back to axios's message, then a generic one.
 */
function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  const axiosErr = error as AxiosError<any>;
  const body = axiosErr.response?.data;

  const message =
    (typeof body === "string" && body.trim() && body) ||
    body?.message ||
    body?.error ||
    body?.detail ||
    axiosErr.message ||
    "Something went wrong";

  return new ApiError(
    axiosErr.response?.status ?? 0,
    message,
    body?.code,
    body?.retryAfter,
  );
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!originalRequest) throw toApiError(error);

    // ── Bug A fix: never refresh for auth endpoints ─────────────────────
    const isAuthEndpoint = NO_REFRESH_ENDPOINTS.some((p) =>
      originalRequest.url?.includes(p),
    );
    if (isAuthEndpoint) {
      // Their 401s (and any other errors) surface as-is.
      throw toApiError(error);
    }

    // Only 401s are retryable, and only once.
    if (error.response?.status !== 401 || originalRequest._retry) {
      throw toApiError(error); // ── Bug B fix: always normalize
    }

    originalRequest._retry = true;

    // Another request is already refreshing → queue and wait.
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        requestQueue.push({
          resolve: () => resolve(apiClient(originalRequest)),
          reject: (e) => reject(toApiError(e)),
        });
      });
    }

    isRefreshing = true;
    try {
      await axios.post(
        `${apiClient.defaults.baseURL}${REFRESH_ENDPOINT}`,
        {},
        { withCredentials: true },
      );

      isRefreshing = false;
      const queue = requestQueue;
      requestQueue = [];
      queue.forEach((entry) => entry.resolve(undefined));

      return apiClient(originalRequest);
    } catch (refreshError) {
      isRefreshing = false;
      const queue = requestQueue;
      requestQueue = [];
      queue.forEach((entry) => entry.reject(toApiError(refreshError)));

      window.dispatchEvent(new Event("auth:session-expired"));
      throw toApiError(refreshError);
    }
  },
);