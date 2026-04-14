import axios, { type AxiosInstance } from "axios";

const rawBase = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/+$/, "");
const baseURL = rawBase.endsWith("/api") ? rawBase : `${rawBase}/api`;

export const getAuthToken = (): string | null => {
  const persisted = localStorage.getItem("persist:root");
  if (!persisted) return null;

  try {
    const parsed = JSON.parse(persisted);
    const auth = parsed?.authentication;
    if (!auth) return null;
    const authParsed = JSON.parse(auth);
    return authParsed?.token ?? null;
  } catch {
    return null;
  }
};

export const api: AxiosInstance = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getApiUrl = (path: string) => `${baseURL.replace(/\/api\/?$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
