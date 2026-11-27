"use client"

import { useState, useRef } from "react"
import { Upload, X } from "lucide-react"
import { storesService } from "@/lib/stores"
import { cn } from "@/lib/utils"

interface ImageUploaderProps {
  label: string
  imageType: "logo" | "cover"
  value?: string | null
  onChange: (url: string | null) => void
  aspectRatio?: "square" | "wide"
  maxSizeMB?: number
  required?: boolean
}

export function ImageUploader({
  label,
  imageType,
  value,
  onChange,
  aspectRatio = "square",
  maxSizeMB = 5,
  required = false,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a valid image (JPG, PNG, WEBP)")
      return
    }

    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File too large. Max ${maxSizeMB}MB.`)
      return
    }

    setError(null)
    setUploading(true)

    try {
      const url = await storesService.uploadImage(file, imageType)
      onChange(url)
    } catch (err: any) {
      setError(err.message || "Upload failed. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  const handleRemove = () => {
    onChange(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>

      {value ? (
        <div
          className={cn(
            "relative rounded-xl overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50",
            aspectRatio === "square" ? "aspect-square" : "aspect-[16/6]",
          )}
        >
          <img
            src={value}
            alt={label}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1 rounded-full bg-white/80 hover:bg-white text-gray-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <label
          className={cn(
            "flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-[#F97316] hover:bg-[#FFEDD5]/30 transition-colors",
            aspectRatio === "square" ? "aspect-square" : "aspect-[16/6]",
            uploading && "opacity-50 pointer-events-none",
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
          <Upload className="w-6 h-6 text-gray-400" />
          <span className="text-sm text-gray-600">
            {uploading ? "Uploading..." : `Upload ${label.toLowerCase()}`}
          </span>
          <span className="text-xs text-gray-400">
            JPG, PNG, WEBP (max {maxSizeMB}MB)
          </span>
        </label>
      )}

      {error && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  )
}