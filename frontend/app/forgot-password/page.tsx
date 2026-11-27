"use client"

import { useState } from "react"
import Link from "next/link"
import { authService } from "@/lib/auth"

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [msg, setMsg] = useState("")
  const [loading, setLoading] = useState(false)

  const sendOtp = async () => {
    setLoading(true)
    try {
      await fetch("/api/v1/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone_number: phone }) })
      setStep(2)
      setMsg("OTP sent to your phone")
    } catch {
      setMsg("Failed to send OTP")
    } finally {
      setLoading(false)
    }
  }

  const reset = async () => {
    setLoading(true)
    try {
      await fetch("/api/v1/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone_number: phone, code, new_password: newPassword }) })
      setMsg("Password reset successful. You can now sign in.")
      setStep(3)
    } catch {
      setMsg("Reset failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-6">
          <Link href="/" className="text-2xl font-bold text-indigo-600 mb-4 block">SmartStore</Link>
          <h1 className="text-2xl font-bold text-gray-900">Forgot password</h1>
        </div>
        {msg && <div className="mb-4 p-3 rounded bg-blue-50 text-blue-700 text-sm border border-blue-100">{msg}</div>}
        {step === 1 && (
          <div className="space-y-4">
            <input type="tel" placeholder="+2519xxxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            <button onClick={sendOtp} disabled={loading} className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-300">{loading ? "Sending..." : "Send OTP"}</button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <input placeholder="4-digit code" value={code} onChange={(e) => setCode(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            <button onClick={reset} disabled={loading} className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg disabled:bg-indigo-300">{loading ? "Resetting..." : "Reset password"}</button>
          </div>
        )}
        {step === 3 && (
          <Link href="/login" className="text-indigo-600 font-medium hover:underline">Back to sign in</Link>
        )}
      </div>
    </div>
  )
}
