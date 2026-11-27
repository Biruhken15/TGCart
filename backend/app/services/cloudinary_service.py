"""Cloudinary image upload service for store logos and covers."""

import cloudinary
import cloudinary.uploader
from fastapi import HTTPException, status, UploadFile

from app.core.config import settings


# Configure Cloudinary
if settings.CLOUDINARY_URL:
    cloudinary.config(cloudinary_url=settings.CLOUDINARY_URL, secure=True)
else:
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


class CloudinaryService:
    """Handles image uploads to Cloudinary."""

    @staticmethod
    async def upload_image(file: UploadFile, folder: str = "smartstore/stores") -> str:
        """Upload an image to Cloudinary and return the secure URL."""
        # Validate file type
        if file.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_IMAGE_TYPES)}",
            )

        # Validate file size
        contents = await file.read()
        if len(contents) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large. Max size: {MAX_FILE_SIZE // (1024*1024)}MB",
            )

        # Reset file pointer for upload
        await file.seek(0)

        try:
            result = cloudinary.uploader.upload(
                contents,
                folder=folder,
                resource_type="auto",
                transformation=[
                    {"quality": "auto:good"},
                    {"fetch_format": "auto"},
                ],
            )
            return result["secure_url"]
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Image upload failed: {str(exc)}",
            ) from exc