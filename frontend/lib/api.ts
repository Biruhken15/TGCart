import axios, { AxiosError, InternalAxiosRequestConfig } from "axios"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
})

// Attach JWT access token to every request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token")
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Optional: auto-refresh on 401 (can be extended)
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    return Promise.reject(error)
  }
)

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface User {
  id: string
  first_name: string
  last_name: string
  username: string | null
  email: string | null
  phone_number: string | null
  role: string
  is_active: boolean
  is_verified: boolean
  telegram_id: number | null
  telegram_username: string | null
  last_login_at: string | null
  created_at: string
}

export interface LoginResponse {
  user: User
  access_token: string
  refresh_token: string
  token_type: string
}

export const TOKEN_KEYS = {
  access: "access_token",
  refresh: "refresh_token",
  user: "auth_user",
}

export function setTokens(tokens: AuthTokens, user: User) {
  localStorage.setItem(TOKEN_KEYS.access, tokens.access_token)
  localStorage.setItem(TOKEN_KEYS.refresh, tokens.refresh_token)
  localStorage.setItem(TOKEN_KEYS.user, JSON.stringify(user))
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEYS.access)
  localStorage.removeItem(TOKEN_KEYS.refresh)
  localStorage.removeItem(TOKEN_KEYS.user)
}

export function getAccessToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem(TOKEN_KEYS.access)
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(TOKEN_KEYS.user)
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export function isAuthenticated() {
  return !!getAccessToken()
}