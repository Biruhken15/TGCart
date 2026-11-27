"""Admin user management endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.schemas.user import UserOut
from app.services.user_service import UserService

router = APIRouter()


def _get_user_service(db: Session = Depends(get_db)) -> UserService:
    return UserService(db)


def _require_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return current_user


@router.get("/users", tags=["Admin Users"])
def list_users(
    admin: User = Depends(_require_admin),
    user_service: UserService = Depends(_get_user_service),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    status: str | None = Query(default=None),
):
    """List users with optional status filter and pagination."""
    return user_service.list_users(skip=skip, limit=limit, status=status)


@router.get("/users/stats", tags=["Admin Users"])
def get_user_stats(
    admin: User = Depends(_require_admin),
    user_service: UserService = Depends(_get_user_service),
):
    """Return user statistics used by admin dashboard cards."""
    return user_service.get_stats()


@router.get("/users/{user_id}", response_model=UserOut, tags=["Admin Users"])
def get_user(
    user_id: UUID,
    admin: User = Depends(_require_admin),
    user_service: UserService = Depends(_get_user_service),
):
    return user_service.get_by_id(user_id)


@router.patch("/users/{user_id}/status", response_model=UserOut, tags=["Admin Users"])
def update_user_status(
    user_id: UUID,
    is_active: bool,
    admin: User = Depends(_require_admin),
    user_service: UserService = Depends(_get_user_service),
):
    return user_service.update_user_status(user_id, is_active)


@router.delete("/users/{user_id}", tags=["Admin Users"])
def delete_user(
    user_id: UUID,
    admin: User = Depends(_require_admin),
    user_service: UserService = Depends(_get_user_service),
):
    return user_service.delete_user(user_id)
