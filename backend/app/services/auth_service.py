"""Authentication business logic: register, login, refresh, Telegram auth."""

import hashlib
import hmac
import json
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_password_hash,
    verify_password,
)
from app.models.user import User
from app.schemas.user import TelegramAuth, UserLogin, UserRegister


class AuthService:
    """Encapsulates all authentication business logic."""

    MAX_FAILED_ATTEMPTS = 5
    LOCKOUT_MINUTES = 30

    def __init__(self, db: Session):
        self.db = db

    # ------------------------------------------------------------------ #
    # Registration
    # ------------------------------------------------------------------ #
    def register_customer(self, data: UserRegister) -> User:
        """Register a new customer. Role is always 'customer' (assigned by backend)."""
        if data.email:
            existing = self.db.query(User).filter(User.email == data.email).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Email already registered",
                )

        if data.phone_number:
            existing = self.db.query(User).filter(User.phone_number == data.phone_number).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Phone number already registered",
                )

        if data.username:
            existing = self.db.query(User).filter(User.username == data.username).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Username already taken",
                )

        user = User(
            first_name=data.first_name,
            last_name=data.last_name,
            username=data.username,
            email=data.email,
            phone_number=data.phone_number,
            password_hash=get_password_hash(data.password),
            role="customer",
            is_active=True,
            is_verified=False,
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user
    # ------------------------------------------------------------------ #
    # Login
    # ------------------------------------------------------------------ #
    def authenticate(self, data: UserLogin) -> User:
        """Authenticate a user by email or phone + password."""
        user = None
        if data.phone_number:
            user = self.db.query(User).filter(User.phone_number == data.phone_number).first()

        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials",
            )

        if user.locked_until and user.locked_until > datetime.now(timezone.utc):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Account locked until {user.locked_until.isoformat()}",
            )

        if not verify_password(data.password, user.password_hash):
            self._increment_failed_attempts(user)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials",
            )

        user.failed_login_attempts = 0
        user.locked_until = None
        user.last_login_at = datetime.now(timezone.utc)
        self.db.commit()
        self.db.refresh(user)
        return user

    def _increment_failed_attempts(self, user: User) -> None:
        user.failed_login_attempts += 1
        if user.failed_login_attempts >= self.MAX_FAILED_ATTEMPTS:
            user.locked_until = datetime.now(timezone.utc) + timedelta(minutes=self.LOCKOUT_MINUTES)
        self.db.commit()

    # ------------------------------------------------------------------ #
    # Tokens
    # ------------------------------------------------------------------ #
    def create_tokens(self, user: User) -> dict:
        """Create access + refresh token pair for a user."""
        access_token = create_access_token(subject=str(user.id))
        refresh_token = create_refresh_token(subject=str(user.id))
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
        }

    def refresh_access_token(self, refresh_token: str) -> dict:
        """Issue a new access token from a valid refresh token."""
        try:
            payload = decode_token(refresh_token)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired refresh token",
            )
        if payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type",
            )
        user_id = payload.get("sub")
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive",
            )
        access_token = create_access_token(subject=str(user.id))
        return {"access_token": access_token, "token_type": "bearer"}

    # ------------------------------------------------------------------ #
    # Telegram WebApp initData validation
    # ------------------------------------------------------------------ #
    def validate_telegram_init_data(self, data: TelegramAuth) -> dict:
        """Validate Telegram WebApp initData and return the user payload."""
        if not settings.TELEGRAM_BOT_TOKEN:
            raise HTTPException(
                status_code=status.HTTP_503_UNAVAILABLE,
                detail="Telegram bot token not configured",
            )

        init_data = data.init_data
        params: dict[str, str] = {}
        for chunk in init_data.split("&"):
            if "=" in chunk:
                k, v = chunk.split("=", 1)
                params[k] = v

        received_hash = params.pop("hash", "")
        if not received_hash:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Missing hash in initData",
            )

        data_check_string = "\n".join(f"{k}={params[k]}" for k in sorted(params))
        secret_key = hmac.new(
            b"WebAppData", settings.TELEGRAM_BOT_TOKEN.encode(), hashlib.sha256
        ).digest()
        calculated_hash = hmac.new(
            secret_key, data_check_string.encode(), hashlib.sha256
        ).hexdigest()

        if not hmac.compare_digest(calculated_hash, received_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid Telegram initData hash",
            )

        auth_date = params.get("auth_date")
        if auth_date:
            try:
                if datetime.now(timezone.utc).timestamp() - int(auth_date) > 86400:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Telegram initData expired",
                    )
            except ValueError:
                pass

        user_info = {}
        if "user" in params:
            try:
                user_info = json.loads(params["user"])
            except json.JSONDecodeError:
                user_info = {}

        return {"user": user_info, "raw": params}