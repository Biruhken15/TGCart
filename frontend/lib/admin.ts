import { api } from "./api";
import type { StoreWithLegal } from "./stores";

export interface AdminUser {
  id: string;
  first_name: string;
  last_name: string;
  username: string | null;
  email: string | null;
  phone_number: string | null;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  telegram_id: number | null;
  telegram_username: string | null;
  last_login_at: string | null;
  created_at: string;
}

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface StoreStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export const adminService = {
  async getUserStats() {
    const res = await api.get("/api/v1/admin/users/stats");
    return res.data as UserStats;
  },

  async getUsers(page = 1, limit = 10, status?: string) {
    const skip = (page - 1) * limit;
    const res = await api.get("/api/v1/admin/users", {
      params: { skip, limit, status },
    });
    return res.data as { items: AdminUser[]; total: number };
  },

  async getUserById(userId: string) {
    const res = await api.get(`/api/v1/admin/users/${userId}`);
    return res.data as AdminUser;
  },

  async toggleUserStatus(userId: string, isActive: boolean) {
    const res = await api.patch(`/api/v1/admin/users/${userId}/status`, null, {
      params: { is_active: isActive },
    });
    return res.data as AdminUser;
  },

  async deleteUser(userId: string) {
    const res = await api.delete(`/api/v1/admin/users/${userId}`);
    return res.data as { success: boolean; deleted_user_id: string };
  },

  async getStoreStats() {
    const res = await api.get("/api/v1/admin/stores/stats");
    return res.data as StoreStats;
  },

  async getStores(page = 1, limit = 10, status = "all") {
    const skip = (page - 1) * limit;
    const res = await api.get("/api/v1/admin/stores", {
      params: { skip, limit, status },
    });
    return res.data as { items: StoreWithLegal[]; total: number };
  },

  async approveStore(storeId: string, approvalStatus: "approved" | "rejected") {
    const res = await api.put(`/api/v1/admin/stores/${storeId}/approve`, {
      approval_status: approvalStatus,
    });
    return res.data as { id: string; approval_status: string };
  },

  async deleteStore(storeId: string) {
    const res = await api.delete(`/api/v1/admin/stores/${storeId}`);
    return res.data as { success: boolean; deleted_store_id: string };
  },

  async getStoreById(storeId: string) {
    const res = await api.get(`/api/v1/admin/stores/${storeId}`);
    return res.data as StoreWithLegal;
  },
};
