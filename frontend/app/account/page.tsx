"use client"

import { isAuthenticated } from "@/lib/api"
import { authService } from "@/lib/auth"
import ProfileEditForm from "@/components/account/ProfileEditForm"
import ChangePasswordForm from "@/components/account/ChangePasswordForm"
import DeleteAccountModal from "@/components/account/DeleteAccountModal"
import { redirect } from "next/navigation"
import { useState, useEffect } from "react"

export default function AccountPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  useEffect(() => {
    if (!isAuthenticated()) {
      redirect("/login")
    }
    authService.getMe().then(setUser).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!user) {
    return redirect("/login")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
          <p className="text-gray-600 mt-2">Manage your profile and account settings.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <ProfileEditForm user={user} onUpdate={() => authService.getMe().then(setUser)} />
            <ChangePasswordForm />
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="w-full py-3 border border-red-200 rounded-lg text-red-600 hover:bg-red-50 font-medium transition"
            >
              Delete Account
            </button>
          </div>
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Summary</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 uppercase">Full Name</p>
                  <p className="text-gray-900">{user.first_name} {user.last_name}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 uppercase">Email</p>
                  <p className="text-gray-900">{user.email || "Not set"}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 uppercase">Phone</p>
                  <p className="text-gray-900">{user.phone_number || "Not set"}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 uppercase">Username</p>
                  <p className="text-gray-900">{user.username || "Not set"}</p>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 uppercase">Role</p>
                  <p className="text-gray-900 capitalize">{user.role}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 uppercase">Member Since</p>
                  <p className="text-gray-900">{new Date(user.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DeleteAccountModal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} />
      </div>
    </div>
  )
}