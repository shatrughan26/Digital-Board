"use client";

import axios from "axios";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.trim();

if (!API_BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_URL must be configured before starting the frontend.");
}

export const MEDIA_BASE_URL = (
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL || API_BASE_URL
).replace(/\/$/, "");

function isLoopbackUrl(value) {
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.startsWith("127.") ||
      hostname === "[::1]" ||
      hostname === "::1"
    );
  } catch {
    return false;
  }
}

if (process.env.NODE_ENV === "production") {
  if (isLoopbackUrl(API_BASE_URL)) {
    throw new Error("NEXT_PUBLIC_API_URL must not use localhost in production.");
  }
  if (isLoopbackUrl(MEDIA_BASE_URL)) {
    throw new Error(
      "NEXT_PUBLIC_MEDIA_BASE_URL must not use localhost in production.",
    );
  }
}

const api = axios.create({
  baseURL: `${API_BASE_URL.replace(/\/$/, "")}/api`,
  timeout: 15000,
});

const accessTokenKey = "digital_board_access";
const refreshTokenKey = "digital_board_refresh";
const savedUserKey = "digital_board_user";
const savedUserChangeEvent = "digital-board-user-change";

export function getAccessToken() {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(accessTokenKey);
}

export function getRefreshToken() {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(refreshTokenKey);
}

export function saveTokens(access, refresh) {
  if (typeof window === "undefined") return;
  if (access) window.localStorage.setItem(accessTokenKey, access);
  if (refresh) window.localStorage.setItem(refreshTokenKey, refresh);
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(accessTokenKey);
  window.localStorage.removeItem(refreshTokenKey);
  window.localStorage.removeItem(savedUserKey);
  window.dispatchEvent(new Event(savedUserChangeEvent));
}

export function getSavedUser() {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(savedUserKey);
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function getSavedUserSnapshot() {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(savedUserKey);
}

export function subscribeToSavedUser(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(savedUserChangeEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(savedUserChangeEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

export function saveUser(user) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(savedUserKey, JSON.stringify(user));
  window.dispatchEvent(new Event(savedUserChangeEvent));
}

function redirectToLogin() {
  if (
    typeof window !== "undefined" &&
    window.location.pathname !== "/login"
  ) {
    window.location.assign("/login");
  }
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (!(config.data instanceof FormData) && !config.headers["Content-Type"]) {
    config.headers["Content-Type"] = "application/json";
  }
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status !== 401 || originalRequest?._retry) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest?.url || "";
    if (
      requestUrl.includes("/accounts/login/") ||
      requestUrl.includes("/accounts/supabase-login/") ||
      requestUrl.includes("/accounts/token/refresh/")
    ) {
      return Promise.reject(error);
    }

    const refresh = getRefreshToken();
    if (!refresh) {
      clearTokens();
      redirectToLogin();
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      if (!refreshing) {
        refreshing = axios
          .post(
            `${API_BASE_URL.replace(/\/$/, "")}/api/accounts/token/refresh/`,
            { refresh },
          )
          .finally(() => {
            refreshing = null;
          });
      }
      const response = await refreshing;
      saveTokens(response.data.access, response.data.refresh);
      originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
      return api(originalRequest);
    } catch (refreshError) {
      clearTokens();
      redirectToLogin();
      return Promise.reject(refreshError);
    }
  },
);

export async function login(identifier, password) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      "Supabase authentication is not configured. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  const email = identifier.trim();
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (authError) {
    throw new Error(authError.message);
  }
  if (!authData.session?.access_token) {
    throw new Error("Supabase did not create a valid session.");
  }

  const response = await api.post("/accounts/supabase-login/", {
    access_token: authData.session.access_token,
  });
  if (!response.data?.access || !response.data?.refresh || !response.data?.user) {
    throw new Error("The backend returned an incomplete authentication response.");
  }
  saveTokens(response.data.access, response.data.refresh);
  saveUser(response.data.user);
  return response.data;
}

export async function logout() {
  if (supabase) {
    await supabase.auth.signOut({ scope: "local" });
  }
  clearTokens();
}

export async function getSupabaseSession() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data.session;
}

export async function getCurrentUser() {
  const response = await api.get("/accounts/profile/");
  saveUser(response.data);
  return response.data;
}

export function mediaUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${MEDIA_BASE_URL}/${String(path).replace(/^\//, "")}`;
}

export default api;
