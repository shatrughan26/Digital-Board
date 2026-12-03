"use client";

import axios from "axios";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

export const MEDIA_BASE_URL =
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL || API_BASE_URL;

const api = axios.create({
  baseURL: `${API_BASE_URL.replace(/\/$/, "")}/api`,
  timeout: 15000,
});

const accessTokenKey = "digital_board_access";
const refreshTokenKey = "digital_board_refresh";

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
  window.localStorage.removeItem("digital_board_user");
}

export function getSavedUser() {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem("digital_board_user");
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function saveUser(user) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("digital_board_user", JSON.stringify(user));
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

    const refresh = getRefreshToken();
    if (!refresh) {
      clearTokens();
      if (typeof window !== "undefined") {
        window.location.assign("/login");
      }
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      refreshing ||= axios.post(
        `${API_BASE_URL.replace(/\/$/, "")}/api/accounts/token/refresh/`,
        { refresh },
      );
      const response = await refreshing;
      refreshing = null;
      saveTokens(response.data.access, response.data.refresh);
      originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
      return api(originalRequest);
    } catch (refreshError) {
      refreshing = null;
      clearTokens();
      if (typeof window !== "undefined") {
        window.location.assign("/login");
      }
      return Promise.reject(refreshError);
    }
  },
);

export async function login(identifier, password) {
  const response = await api.post("/accounts/login/", {
    username: identifier,
    password,
  });
  saveTokens(response.data.access, response.data.refresh);

  let user = null;
  try {
    const profile = await api.get("/accounts/profile/");
    user = profile.data;
  } catch {
    user = null;
  }
  if (user) saveUser(user);
  return { ...response.data, user };
}

export function logout() {
  clearTokens();
}

export async function getCurrentUser() {
  const response = await api.get("/accounts/profile/");
  saveUser(response.data);
  return response.data;
}

export function mediaUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${MEDIA_BASE_URL.replace(/\/$/, "")}/${String(path).replace(/^\//, "")}`;
}

export default api;
