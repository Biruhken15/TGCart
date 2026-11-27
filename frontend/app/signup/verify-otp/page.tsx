"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { authService } from "@/lib/auth"

const SIGNUP_FORM_KEY = "smartstore_signup_form"

type SignupForm = {
  first_name: string
  last_name: string
  email: string
  phone_number: string
  password: string
  confirm_password: string
  username: string
}

export default function VerifyOtpPage() {
  const router = useRouter()
  const [form, setForm] = useState<SignupForm | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [msg, setMsg] = useState("")
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)

  // Restore the signup form persisted from the /signup page
  useEffect(() => {
    const raw = localStorage.getItem(SIGNUP_FORM_KEY)
    if (!raw) {
      router.push("/signup")
      return
    }
    try {
      setForm(JSON.parse(raw) as SignupForm)
    } catch {
      localStorage.removeItem(SIGNUP_FORM_KEY)
      router.push("/signup")
    }
  }, [router])

  const maskPhone = (phone: string) => {
    if (!phone) return ""
    const visible = phone.slice(-4)
    return "*".repeat(Math.max(phone.length - 4, 0)) + visible
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setMsg("")
    if (!form) return
    if (!/^\d{4,6}$/.test(code)) {
      setError("Please enter a valid verification code")
      return
    }
    setLoading(true)
    try {
      // Step 2: verify OTP + create the account in one call
      await authService.registerWithOtp({
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        phone_number: form.phone_number,
        password: form.password,
        confirm_password: form.confirm_password,
        username: form.username || undefined,
        code,
      })
      // Auto-login after successful registration
      await authService.login({
        phone_number: form.phone_number,
        password: form.password,
      })
      localStorage.removeItem(SIGNUP_FORM_KEY)
      setMsg("Registered successfully! Welcome to SmartStore.")
      setTimeout(() => router.push("/"), 1500)
    } catch (err: any) {
      setError(err.response?.data?.detail || "Verification failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const resendOtp = async () => {
    if (!form) return
    setResendLoading(true)
    try {
      await authService.sendOtp(form.phone_number)
      setMsg("A new code has been sent to your phone.")
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to resend code.")
    } finally {
      setResendLoading(false)
    }
  }

  if (!form) return null

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-indigo-600 mb-4 block">
            SmartStore
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Verify phone</h1>
          <p className="text-gray-600">
            We sent a 4-digit code to <b>{maskPhone(form.phone_number)}</b>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-100">
            {error}
          </div>
        )}
        {msg && (
          <div className="mb-6 p-3 rounded bg-blue-50 text-blue-700 text-sm border border-blue-100">
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Verification code
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="1234"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition text-center text-lg font-mono"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !code}
            className="w-full px-4 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition"
          >
            {loading ? "Verifying..." : "Verify code"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Didn't receive the code?{" "}
          <button
            onClick={resendOtp}
            disabled={resendLoading}
            className="text-indigo-600 font-medium hover:underline disabled:opacity-50"
          >
            {resendLoading ? "Resending..." : "Resend code"}
          </button>
        </p>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-600 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}