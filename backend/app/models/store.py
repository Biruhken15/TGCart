"""Store database models (SQLAlchemy 2.0)."""

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class StoreInfo(Base):
    """Store profile information."""

    __tablename__ = "store_info"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    store_name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    store_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    store_category: Mapped[str] = mapped_column(String(100), nullable=False)
    target_audience: Mapped[str] = mapped_column(String(50), nullable=False, default="all")
    store_phone: Mapped[str] = mapped_column(String(20), nullable=False)
    store_address: Mapped[str] = mapped_column(Text, nullable=False)
    store_logo_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    store_cover_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    approval_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relationships
    user = relationship("User", back_populates="store_info")
    legal_info = relationship(
        "StoreLegalInfo", back_populates="store", uselist=False, cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:  # pragma: no cover
        return f"<StoreInfo id={self.id} name={self.store_name} status={self.approval_status}>"


class StoreLegalInfo(Base):
    """Store legal/business verification information."""

    __tablename__ = "store_legal_info"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    store_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("store_info.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    legal_business_name: Mapped[str] = mapped_column(String(255), nullable=False)
    tin_number: Mapped[str] = mapped_column(String(50), nullable=False)
    trade_license_number: Mapped[str] = mapped_column(String(100), nullable=False)
    license_expiry_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    trade_license_document: Mapped[str | None] = mapped_column(Text, nullable=True)
    commercial_registration_document: Mapped[str | None] = mapped_column(Text, nullable=True)
    verification_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relationships
    store = relationship("StoreInfo", back_populates="legal_info")

    def __repr__(self) -> str:  # pragma: no cover
        return f"<StoreLegalInfo id={self.id} store_id={self.store_id} status={self.verification_status}>"