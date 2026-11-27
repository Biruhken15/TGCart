
"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { type ShopProduct } from "@/lib/shop"

interface ProductImageGalleryProps {
  product: ShopProduct
}

export default function ProductImageGallery({ product }: ProductImageGalleryProps) {
  const productImages = product.images ?? []
  const images =
    productImages.length > 0 ? productImages : product.image_url ? [product.image_url] : []
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const fallbackImage =
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80"
  const currentImage = images.length > 0 ? images[currentIndex] : fallbackImage

  return (
    <div>
      {/* Main image */}
      <div
        className="relative w-full aspect-square bg-[#111827] rounded-3xl overflow-hidden shadow-lg shadow-[#111827]/20"
        onClick={() => {
          setLightboxIndex(currentIndex)
          setLightboxOpen(true)
        }}
      >
        <img
          src={currentImage}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="flex items-center justify-between rounded-2xl bg-black/50 backdrop-blur-sm px-4 py-2">
            <span className="text-xs text-white/80 font-medium">
              {currentIndex + 1} / {images.length || 1}
            </span>
            <div className="flex items-center gap-2">
              {images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setCurrentIndex((i) => (i - 1 + images.length) % images.length)
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setCurrentIndex((i) => (i + 1) % images.length)
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {images.length === 1 && (
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2 rounded-full bg-black/50 backdrop-blur-sm px-3 py-1.5 text-xs text-white/80">
            <svg className="h-3 w-3 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Tap to zoom
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`flex-shrink-0 aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-200 ${
                currentIndex === idx
                  ? "border-[#d91b71] shadow-lg shadow-[#d91b71]/20"
                  : "border-[#e2e8f0] bg-[#f3f4f8] hover:border-[#d91b71]/50"
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {isLightboxOpen && images.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close button */}
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Navigation buttons */}
          <button
            onClick={() => setLightboxIndex((i) => (i - 1 + images.length) % images.length)}
            className="absolute left-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => setLightboxIndex((i) => (i + 1 + images.length) % images.length)}
            className="absolute right-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Image */}
          <div className="relative w-full max-w-5xl aspect-video">
            <img
              src={images[lightboxIndex]}
              alt={product.name}
              className="w-full h-full object-contain"
            />

            {/* Image counter */}
            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex items-center justify-between rounded-2xl bg-black/50 backdrop-blur-sm px-4 py-3">
                <span className="text-sm text-white/80 font-medium">
                  {lightboxIndex + 1} / {images.length}
                </span>
                <div className="flex gap-1">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setLightboxIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-200 ${
                        lightboxIndex === idx
                          ? "w-6 bg-white"
                          : "w-2 bg-white/40 hover:bg-white/60"
                      }`}
                      aria-label={`Go to image ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
