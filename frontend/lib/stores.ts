import { api } from "./api"

export interface StoreInfo {
  id: string
  user_id: string
  store_name: string
  store_category: string
  target_audience: string
  store_phone: string
  store_address: string
  store_logo_url: string | null
  store_cover_url: string | null
  approval_status: string
  created_at: string
  updated_at: string
}

export interface StoreLegalInfo {
  id: string
  store_id: string
  legal_business_name: string
  tin_number: string
  trade_license_number: string
  license_expiry_date: string
  trade_license_document: string | null
  commercial_registration_document: string | null
  verification_status: string
  created_at: string
  updated_at: string
}

export interface StoreWithLegal {
  store_info: StoreInfo
  legal_info: StoreLegalInfo | null
}

export interface StoreInfoCreate {
  store_name: string
  store_category: string
  target_audience: string
  store_phone: string
  store_address: string
  store_logo_url?: string | null
  store_cover_url?: string | null
}

export interface StoreLegalInfoCreate {
  legal_business_name: string
  tin_number: string
  trade_license_number: string
  license_expiry_date: string
  trade_license_document?: string | null
  commercial_registration_document?: string | null
}

export interface StoreApproval {
  approval_status: "approved" | "rejected"
  rejection_reason?: string | null
}

export const storesService = {
  async uploadImage(file: File, imageType: "logo" | "cover" | "document") {
    const formData = new FormData()
    formData.append("image_type", imageType)
    formData.append("file", file)

    const token = localStorage.getItem("access_token")
    const res = await fetch(
      `${api.defaults.baseURL}/api/v1/stores/images/upload`,
      {
        method: "POST",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: formData,
      }
    )

    if (!res.ok) {
      const error = await res.json()
      throw new Error(error.detail || "Upload failed")
    }

    const data = await res.json()
    return data.url as string
  },

  async createStoreInfo(data: StoreInfoCreate) {
    const res = await api.post("/api/v1/stores/info", data)
    return res.data as StoreInfo
  },

  async createLegalInfo(data: StoreLegalInfoCreate) {
    const res = await api.post("/api/v1/stores/legal", data)
    return res.data as StoreLegalInfo
  },

  async getApprovedStores(limit = 12) {
    const res = await api.get("/api/v1/stores/approved", { params: { limit } });
    return res.data as StoreWithLegal[];
  },
  async getMyStore() {
    const res = await api.get("/api/v1/stores/me");
    return res.data as StoreWithLegal;
  },

  async getPendingStores() {
    const res = await api.get("/api/v1/admin/stores/pending")
    return res.data as StoreWithLegal[]
  },

  async getStoreById(storeId: string) {
    const res = await api.get(`/api/v1/admin/stores/${storeId}`)
    return res.data as StoreWithLegal
  },

  async approveStore(storeId: string, data: StoreApproval) {
    const res = await api.put(`/api/v1/admin/stores/${storeId}/approve`, data)
    return res.data as StoreInfo
  },
}