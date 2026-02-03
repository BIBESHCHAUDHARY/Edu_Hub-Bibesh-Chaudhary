import axios, { type AxiosInstance } from "axios";

const rawBase = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/+$/, "");
const baseURL = rawBase.endsWith("/api") ? rawBase : `${rawBase}/api`;

export const api: AxiosInstance = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("persist:root")
    ? (() => {
        try {
          const raw = localStorage.getItem("persist:root");
          if (!raw) return null;
          const parsed = JSON.parse(raw);
          const auth = parsed?.authentication;
          if (!auth) return null;
          const authParsed = JSON.parse(auth);
          return authParsed?.token ?? null;
        } catch {
          return null;
        }
      })()
    : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getApiUrl = (path: string) => `${baseURL.replace(/\/api\/?$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
