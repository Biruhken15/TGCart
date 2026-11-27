"""User-related business logic."""

from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_password_hash, verify_password
from app.models.user import User
from app.schemas.user import UserOut, UserUpdate, UserPasswordUpdate


class UserService:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: UUID) -> UserOut:
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        return UserOut.model_validate(user)

    def update_own_user(self, user_id: UUID, data: UserUpdate) -> UserOut:
        """Update the authenticated user's own profile fields."""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

        update_data = data.model_dump(exclude_unset=True)

        if "username" in update_data and update_data["username"] is not None:
            existing = (
                self.db.query(User)
                .filter(User.username == update_data["username"], User.id != user_id)
                .first()
            )
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Username already taken",
                )

        if "email" in update_data and update_data["email"] is not None:
            existing = (
                self.db.query(User)
                .filter(User.email == update_data["email"], User.id != user_id)
                .first()
            )
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Email already registered",
                )

        if "phone_number" in update_data and update_data["phone_number"] is not None:
            existing = (
                self.db.query(User)
                .filter(User.phone_number == update_data["phone_number"], User.id != user_id)
                .first()
            )
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Phone number already registered",
                )

        for field, value in update_data.items():
            setattr(user, field, value)

        self.db.commit()
        self.db.refresh(user)
        return UserOut.model_validate(user)

    def change_own_password(self, user_id: UUID, data: UserPasswordUpdate) -> dict:
        """Change the authenticated user's password after verifying the current one."""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

        if not verify_password(data.current_password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect",
            )

        user.password_hash = get_password_hash(data.new_password)
        self.db.commit()
        return {"message": "Password changed successfully"}

    def delete_own_user(self, user_id: UUID, password: str) -> dict:
        """Delete the authenticated user's account after verifying the password."""
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

        if not verify_password(password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password is incorrect",
            )

        self.db.delete(user)
        self.db.commit()
        return {"success": True, "deleted_user_id": str(user_id)}

    def list_users(self, skip: int = 0, limit: int = 10, status: str | None = None):
        query = self.db.query(User)
        if status == "active":
            query = query.filter(User.is_active.is_(True))
        elif status == "inactive":
            query = query.filter(User.is_active.is_(False))
        elif status == "pending":
            query = query.filter(User.is_verified.is_(False))
        elif status == "approved":
            query = query.filter(User.is_verified.is_(True))

        total = query.count()
        query = query.order_by(User.created_at.desc())
        users = query.offset(skip).limit(limit).all()
        return {"items": [UserOut.model_validate(user) for user in users], "total": total}

    def get_stats(self):
        total_users = self.db.query(User).count()
        active_users = self.db.query(User).filter(User.is_active.is_(True)).count()
        inactive_users = self.db.query(User).filter(User.is_active.is_(False)).count()
        pending_users = self.db.query(User).filter(User.is_verified.is_(False)).count()
        approved_users = self.db.query(User).filter(User.is_verified.is_(True)).count()

        return {
            "total": total_users,
            "active": active_users,
            "inactive": inactive_users,
            "pending": pending_users,
            "approved": approved_users,
            "rejected": inactive_users,
        }

    def update_user_status(self, user_id: UUID, is_active: bool) -> UserOut:
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        user.is_active = is_active
        self.db.commit()
        self.db.refresh(user)
        return UserOut.model_validate(user)

    def delete_user(self, user_id: UUID):
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        self.db.delete(user)
        self.db.commit()
        return {"success": True, "deleted_user_id": str(user_id)}