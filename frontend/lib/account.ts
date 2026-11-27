import { api, type User } from "./api"

export interface AccountUpdateData {
  first_name?: string
  last_name?: string
  username?: string
  email?: string
  phone_number?: string
}

export interface PasswordChangeData {
  current_password: string
  new_password: string
}

export interface AccountDeleteData {
  password: string
}

export interface AccountResponse {
  user: User
  message?: string
}

export const accountService = {
  async getProfile(): Promise<User> {
    const res = await api.get("/api/v1/users/me")
    return res.data
  },

  async updateProfile(data: AccountUpdateData): Promise<User> {
    const res = await api.put("/api/v1/users/me", data)
    return res.data
  },

  async changePassword(data: PasswordChangeData): Promise<{ message: string }> {
    const res = await api.put("/api/v1/users/me/password", data)
    return res.data
  },

  async deleteAccount(data: AccountDeleteData): Promise<{ success: boolean; deleted_user_id: string }> {
    const res = await api.delete("/api/v1/users/me", { data })
    return res.data
  },
}