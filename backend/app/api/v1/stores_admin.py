"""Admin store management API routes: approval workflow, pending list."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.schemas.store import StoreApproval, StoreInfoOut, StoreWithLegal
from app.services.store_service import StoreService

router = APIRouter()


def _get_store_service(db: Session = Depends(get_db)) -> StoreService:
    return StoreService(db)


def _require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Ensure the current user has admin privileges."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return current_user


@router.get("", tags=["Admin Stores"])
def list_stores(
    admin: User = Depends(_require_admin),
    store_service: StoreService = Depends(_get_store_service),
    status: str | None = Query(default=None),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
):
    """List stores with optional status filter and pagination."""
    return store_service.get_stores(status=status, skip=skip, limit=limit)


@router.get("/stats", tags=["Admin Stores"])
def get_store_stats(
    admin: User = Depends(_require_admin),
    store_service: StoreService = Depends(_get_store_service),
):
    """Return store review statistics for dashboard cards."""
    return store_service.get_stats()


@router.get("/pending", response_model=list[StoreWithLegal], tags=["Admin Stores"])
def get_pending_stores(
    admin: User = Depends(_require_admin),
    store_service: StoreService = Depends(_get_store_service),
):
    """List all pending store applications for admin review."""
    return store_service.get_pending_stores()


@router.get("/{store_id}", response_model=StoreWithLegal, tags=["Admin Stores"])
def get_store_by_id(
    store_id: UUID,
    admin: User = Depends(_require_admin),
    store_service: StoreService = Depends(_get_store_service),
):
    """Get a single store by ID for admin review."""
    store = store_service.get_store_by_id(store_id)
    if not store:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Store not found",
        )
    return store


@router.put("/{store_id}/approve", response_model=StoreInfoOut, tags=["Admin Stores"])
def approve_store(
    store_id: UUID,
    data: StoreApproval,
    admin: User = Depends(_require_admin),
    store_service: StoreService = Depends(_get_store_service),
):
    """Approve or reject a store application (admin only)."""
    return store_service.approve_store(store_id, data, admin.id)


@router.delete("/{store_id}", tags=["Admin Stores"])
def delete_store(
    store_id: UUID,
    admin: User = Depends(_require_admin),
    store_service: StoreService = Depends(_get_store_service),
):
    """Delete a store and related legal info."""
    return store_service.delete_store(store_id)
