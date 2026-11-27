"""Pydantic schemas for Store creation, legal info, and admin approval."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field, model_validator


class StoreInfoCreate(BaseModel):
    """Schema for Step 1: Store basic information."""

    store_name: str = Field(..., min_length=1, max_length=150)
    store_description: str | None = Field(default=None, max_length=200)
    store_category: str = Field(..., min_length=1, max_length=100)
    target_audience: str = Field(..., min_length=1, max_length=50)
    store_phone: str = Field(..., min_length=1, max_length=20)
    store_address: str = Field(..., min_length=1)
    store_logo_url: str | None = Field(default=None, max_length=500)
    store_cover_url: str | None = Field(default=None, max_length=500)


class StoreLegalInfoCreate(BaseModel):
    """Schema for Step 2: Store legal/business verification info."""

    legal_business_name: str = Field(..., min_length=1, max_length=255)
    tin_number: str = Field(..., min_length=1, max_length=50)
    trade_license_number: str = Field(..., min_length=1, max_length=100)
    license_expiry_date: datetime
    trade_license_document: str | None = Field(default=None, max_length=500)
    commercial_registration_document: str | None = Field(default=None, max_length=500)


class StoreInfoOut(BaseModel):
    """Public store info representation."""

    id: UUID
    user_id: UUID
    store_name: str
    store_category: str
    target_audience: str
    store_phone: str
    store_address: str
    store_logo_url: str | None = None
    store_cover_url: str | None = None
    approval_status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class StoreLegalInfoOut(BaseModel):
    """Public store legal info representation."""

    id: UUID
    store_id: UUID
    legal_business_name: str
    tin_number: str
    trade_license_number: str
    license_expiry_date: datetime
    trade_license_document: str | None = None
    commercial_registration_document: str | None = None
    verification_status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class StoreApproval(BaseModel):
    """Schema for admin to approve/reject a store."""

    approval_status: str = Field(..., description="approved or rejected")
    rejection_reason: str | None = Field(default=None, max_length=500)

    @model_validator(mode="after")
    def validate_status(self) -> "StoreApproval":
        if self.approval_status not in ("approved", "rejected"):
            raise ValueError("approval_status must be 'approved' or 'rejected'")
        return self


class StoreWithLegal(BaseModel):
    """Combined store info + legal info for admin review."""

    store_info: StoreInfoOut
    legal_info: StoreLegalInfoOut | None = None