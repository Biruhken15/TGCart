"""User management API routes."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.schemas.user import UserOut, UserUpdate, UserPasswordUpdate, UserDelete
from app.services.user_service import UserService

router = APIRouter()


def _get_user_service(db: Session = Depends(get_db)) -> UserService:
    return UserService(db)


@router.get("/me", response_model=UserOut, tags=["Users"])
def get_current_user_profile(
    current_user: User = Depends(get_current_user),
):
    """Get the authenticated user's profile."""
    return current_user


@router.put("/me", response_model=UserOut, tags=["Users"])
def update_current_user_profile(
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
    user_service: UserService = Depends(_get_user_service),
):
    """Update the authenticated user's own profile."""
    return user_service.update_own_user(current_user.id, data)


@router.put("/me/password", tags=["Users"])
def change_current_user_password(
    data: UserPasswordUpdate,
    current_user: User = Depends(get_current_user),
    user_service: UserService = Depends(_get_user_service),
):
    """Change the authenticated user's password."""
    return user_service.change_own_password(current_user.id, data)


@router.delete("/me", tags=["Users"])
def delete_current_user_account(
    data: UserDelete,
    current_user: User = Depends(get_current_user),
    user_service: UserService = Depends(_get_user_service),
):
    """Delete the authenticated user's account."""
    return user_service.delete_own_user(current_user.id, data.password)


@router.get("/{user_id}", response_model=UserOut, tags=["Users"])
def get_user_by_id(
    user_id: UUID,
    current_user: User = Depends(get_current_user),
    user_service: UserService = Depends(_get_user_service),
):
    """Get a user by ID (authenticated access)."""
    return user_service.get_by_id(user_id)