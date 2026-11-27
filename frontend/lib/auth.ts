import { api, LoginResponse, setTokens, clearTokens, getAccessToken } from "./api"

export const authService = {
  async sendOtp(phone: string) {
    const res = await api.post("/api/v1/auth/send-otp", { phone_number: phone, purpose: "registration" })
    return res.data
  },
  async verifyOtp(phone: string, code: string) {
    const res = await api.post("/api/v1/auth/verify-otp", { phone_number: phone, code, purpose: "registration" })
    return res.data
  },
  async register(payload: {
    first_name: string
    last_name: string
    email: string
    phone_number: string
    password: string
    confirm_password: string
    username?: string
  }) {
    const res = await api.post("/api/v1/auth/register", payload)
    return res.data
  },

  async registerWithOtp(payload: {
    first_name: string
    last_name: string
    email: string
    phone_number: string
    password: string
    confirm_password: string
    username?: string
    code: string
  }) {
    const res = await api.post("/api/v1/auth/register-with-otp", payload)
    return res.data
  },

  async login(payload: {
    email?: string
    phone_number?: string
    password: string
  }) {
    const res = await api.post<LoginResponse>("/api/v1/auth/login", payload)
    const { user, access_token, refresh_token } = res.data
    setTokens({ access_token, refresh_token, token_type: "bearer" }, user)
    return res.data
  },

  async refresh(refresh_token: string) {
    const res = await api.post("/api/v1/auth/refresh", { refresh_token })
    return res.data
  },

  async logout() {
    clearTokens()
  },

  async getMe() {
    const res = await api.get("/api/v1/users/me")
    return res.data
  },

  async telegramAuth(initData: string) {
    const res = await api.post("/api/v1/auth/telegram", { init_data: initData })
    return res.data
  },

  get token() {
    return getAccessToken()
  },
}