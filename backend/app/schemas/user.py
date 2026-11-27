"""Pydantic schemas for User registration, login, and responses."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, model_validator


class UserRegister(BaseModel):
    """Schema for customer registration (public signup)."""

    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone_number: str = Field(..., min_length=9, max_length=20, pattern=r"^(\+251|0)?9\d{8}$")
    password: str = Field(..., min_length=8, max_length=128)
    confirm_password: str = Field(..., min_length=8, max_length=128)
    username: str | None = Field(default=None, max_length=50)

    @model_validator(mode="after")
    def passwords_match(self) -> "UserRegister":
        if self.password != self.confirm_password:
            raise ValueError("password and confirm_password do not match")
        return self


class UserRegisterWithOTP(UserRegister):
    """Schema for OTP-verified customer registration.

    Extends :class:`UserRegister` with the OTP code the user received via SMS.
    The backend verifies phone ownership before creating the account.
    """

    code: str = Field(..., min_length=4, max_length=6, description="OTP code received via SMS")


class UserLogin(BaseModel):
    """Schema for login via phone number only."""

    phone_number: str = Field(..., min_length=9, max_length=20, pattern=r"^(\+251|0)?9\d{8}$")
    password: str = Field(..., min_length=1)


class TelegramAuth(BaseModel):
    """Schema for Telegram WebApp initData validation."""

    init_data: str


class UserOut(BaseModel):
    """Public user representation returned to clients."""

    id: UUID
    first_name: str
    last_name: str
    username: str | None = None
    email: str | None = None
    phone_number: str | None = None
    role: str
    is_active: bool
    is_verified: bool
    telegram_id: int | None = None
    telegram_username: str | None = None
    last_login_at: datetime | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenRefresh(BaseModel):
    refresh_token: str


class UserUpdate(BaseModel):
    """Schema for updating the authenticated user's own profile."""

    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    username: str | None = Field(default=None, max_length=50)
    email: str | None = Field(default=None, max_length=255)
    phone_number: str | None = Field(default=None, min_length=9, max_length=20, pattern=r"^(\+251|0)?9\d{8}$")

    model_config = {"from_attributes": True}


class UserPasswordUpdate(BaseModel):
    """Schema for changing the authenticated user's password."""

    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)


class UserDelete(BaseModel):
    """Schema for account deletion confirmation."""

    password: str = Field(..., min_length=1)