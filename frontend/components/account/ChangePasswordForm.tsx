"use client"

import { useState } from "react"
import { accountService } from "@/lib/account"

export default function ChangePasswordForm() {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    current_password: "",
    new_password: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await accountService.changePassword({
        current_password: formData.current_password,
        new_password: formData.new_password,
      })
      setFormData({ current_password: "", new_password: "" })
      alert("Password changed successfully")
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to change password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Change Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
          <input type="password" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" value={formData.current_password} onChange={(e) => setFormData({ ...formData, current_password: e.target.value })} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
          <input type="password" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" value={formData.new_password} onChange={(e) => setFormData({ ...formData, new_password: e.target.value })} required minLength={8} />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50">{loading ? "Updating..." : "Change Password"}</button>
      </form>
    </div>
  )
}