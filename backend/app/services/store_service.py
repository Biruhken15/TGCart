"""Store business logic: creation, legal info, admin approval."""

from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import HTTPException, status, UploadFile
from sqlalchemy.orm import Session

from app.models.outbox import OutboxEvent
from app.models.store import StoreInfo, StoreLegalInfo
from app.models.user import User
from app.repositories.store_repository import StoreRepository
from app.schemas.store import StoreApproval, StoreInfoCreate, StoreLegalInfoCreate, StoreWithLegal
from app.services.cloudinary_service import CloudinaryService


class StoreService:
    """Encapsulates all store-related business logic."""

    def __init__(self, db: Session):
        self.db = db
        self.repo = StoreRepository(db)

    # Step 1: Store Info
    def create_store_info(
        self, user_id: UUID, data: StoreInfoCreate
    ) -> StoreInfo:
        """Create store basic information. One store per user."""
        existing = self.repo.get_by_user(user_id)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Store already exists for this user",
            )

        store = StoreInfo(
            user_id=user_id,
            store_name=data.store_name,
            store_description=data.store_description,
            store_category=data.store_category,
            target_audience=data.target_audience,
            store_phone=data.store_phone,
            store_address=data.store_address,
            store_logo_url=data.store_logo_url,
            store_cover_url=data.store_cover_url,
            approval_status="pending",
        )
        self.db.add(store)
        self.db.commit()
        self.db.refresh(store)
        return store

    def upload_store_image(
        self, file: UploadFile, image_type: str
    ) -> str:
        """Upload store logo or cover image to Cloudinary."""
        folder = f"smartstore/stores/{image_type}"
        return CloudinaryService.upload_image(file, folder)

    # Step 2: Legal Info
    def create_legal_info(
        self, store_id: UUID, data: StoreLegalInfoCreate
    ) -> StoreLegalInfo:
        """Create store legal/business verification information."""
        store = self.repo.get_by_id(store_id)
        if not store:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Store not found",
            )

        existing = self.db.query(StoreLegalInfo).filter(StoreLegalInfo.store_id == store_id).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Legal info already exists for this store",
            )

        legal = StoreLegalInfo(
            store_id=store_id,
            legal_business_name=data.legal_business_name,
            tin_number=data.tin_number,
            trade_license_number=data.trade_license_number,
            license_expiry_date=data.license_expiry_date,
            trade_license_document=data.trade_license_document,
            commercial_registration_document=data.commercial_registration_document,
            verification_status="pending",
        )
        self.db.add(legal)
        self.db.commit()
        self.db.refresh(legal)
        return legal

    # Getters
    def get_store_by_user(self, user_id: UUID) -> StoreWithLegal | None:
        """Get store info with legal info by user ID."""
        store = (
            self.db.query(StoreInfo)
            .filter(StoreInfo.user_id == user_id)
            .first()
        )
        if not store:
            return None

        legal = (
            self.db.query(StoreLegalInfo)
            .filter(StoreLegalInfo.store_id == store.id)
            .first()
        )
        return StoreWithLegal(store_info=store, legal_info=legal)

    def get_store_by_id(self, store_id: UUID) -> StoreWithLegal | None:
        """Get store with legal info by store ID (admin use)."""
        store = self.db.query(StoreInfo).filter(StoreInfo.id == store_id).first()
        if not store:
            return None

        legal = (
            self.db.query(StoreLegalInfo)
            .filter(StoreLegalInfo.store_id == store_id)
            .first()
        )
        return StoreWithLegal(store_info=store, legal_info=legal)

    def get_pending_stores(self) -> list[StoreWithLegal]:
        """Get all pending stores for admin review."""
        stores = (
            self.db.query(StoreInfo)
            .filter(StoreInfo.approval_status == "pending")
            .all()
        )
        result = []
        for store in stores:
            legal = (
                self.db.query(StoreLegalInfo)
                .filter(StoreLegalInfo.store_id == store.id)
                .first()
            )
            result.append(StoreWithLegal(store_info=store, legal_info=legal))
        return result

    def get_stores(self, status: str | None = None, skip: int = 0, limit: int = 10):
        query = self.db.query(StoreInfo)
        if status and status != "all":
            query = query.filter(StoreInfo.approval_status == status)
        total = query.count()
        query = query.order_by(StoreInfo.created_at.desc())
        stores = query.offset(skip).limit(limit).all()
        result = []
        for store in stores:
            legal = (
                self.db.query(StoreLegalInfo)
                .filter(StoreLegalInfo.store_id == store.id)
                .first()
            )
            result.append(StoreWithLegal(store_info=store, legal_info=legal))
        return {"items": result, "total": total}

    def get_stats(self):
        total = self.db.query(StoreInfo).count()
        pending = self.db.query(StoreInfo).filter(StoreInfo.approval_status == "pending").count()
        approved = self.db.query(StoreInfo).filter(StoreInfo.approval_status == "approved").count()
        rejected = self.db.query(StoreInfo).filter(StoreInfo.approval_status == "rejected").count()
        return {
            "total": total,
            "pending": pending,
            "approved": approved,
            "rejected": rejected,
        }

    # Admin Approval
    def approve_store(
        self, store_id: UUID, data: StoreApproval, admin_id: UUID
    ) -> StoreInfo:
        """Approve or reject a store (admin only)."""
        store = self.db.query(StoreInfo).filter(StoreInfo.id == store_id).first()
        if not store:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Store not found",
            )

        store.approval_status = data.approval_status

        if data.approval_status == "approved":
            user = self.db.query(User).filter(User.id == store.user_id).first()
            if user:
                user.role = "merchant"
                user.is_verified = True

        if data.approval_status == "rejected":
            legal = (
                self.db.query(StoreLegalInfo)
                .filter(StoreLegalInfo.store_id == store_id)
                .first()
            )
            if legal:
                legal.verification_status = "rejected"

        self.db.add(
            OutboxEvent(
                aggregate_type="store",
                aggregate_id=str(store.id),
                event_type=f"store.{data.approval_status}",
                payload={"admin_id": str(admin_id)},
            )
        )
        self.db.commit()
        self.db.refresh(store)
        return store

    def delete_store(self, store_id: UUID):
        store = self.db.query(StoreInfo).filter(StoreInfo.id == store_id).first()
        if not store:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Store not found",
            )
        self.db.delete(store)
        self.db.commit()
        return {"success": True, "deleted_store_id": str(store_id)}
