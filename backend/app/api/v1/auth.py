"""Authentication API routes: register, login, refresh, telegram, me."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.core.security import create_access_token
from app.models.user import User
from app.schemas.user import (
    TelegramAuth,
    UserLogin,
    UserOut,
    UserRegister,
    UserRegisterWithOTP,
)
from app.services.auth_service import AuthService
from app.services.otp_service import OTPService
from app.services.sms_service import SMSService



router = APIRouter()


def _get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    return AuthService(db)


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED, tags=["Auth"])
def register(user_in: UserRegister, auth_service: AuthService = Depends(_get_auth_service)):
    """Register a new customer. Role is automatically set to 'customer'."""
    return auth_service.register_customer(user_in)


@router.post(
    "/register-with-otp",
    response_model=UserOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Auth"],
)
async def register_with_otp(
    user_in: UserRegisterWithOTP,
    db: Session = Depends(get_db),
):
    """Register a customer only after phone ownership is proven via OTP.

    Verifies the OTP first; if valid, creates the customer account with
    ``is_verified=True``. The OTP is single-use and is consumed on success.
    """
    otp_service = OTPService(db)
    if not otp_service.verify(user_in.phone_number, user_in.code, "registration"):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")

    auth_service = AuthService(db)
    user = auth_service.register_customer(user_in)
    user.is_verified = True
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", tags=["Auth"])
def login(user_in: UserLogin, auth_service: AuthService = Depends(_get_auth_service)):
    """Authenticate via email or phone + password, return JWT token pair."""
    user = auth_service.authenticate(user_in)
    tokens = auth_service.create_tokens(user)
    return {"user": UserOut.model_validate(user), **tokens}


@router.post("/refresh", tags=["Auth"])
def refresh(token_in: dict, auth_service: AuthService = Depends(_get_auth_service)):
    """Refresh an access token using a valid refresh token."""
    refresh_token = token_in.get("refresh_token")
    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="refresh_token is required",
        )
    return auth_service.refresh_access_token(refresh_token)


@router.post("/telegram", tags=["Auth"])
def telegram_auth(data: TelegramAuth, auth_service: AuthService = Depends(_get_auth_service)):
    """Validate Telegram WebApp initData."""
    return auth_service.validate_telegram_init_data(data)


@router.get("/me", response_model=UserOut, tags=["Auth"])
def me(current_user: User = Depends(get_current_user)):
    """Get the currently authenticated user profile."""
    return current_user
@router.post("/send-otp", tags=["Auth"])
async def send_otp(payload: dict, db: Session = Depends(get_db)):
    phone = payload.get("phone_number")
    purpose = payload.get("purpose", "registration")
    if not phone:
        raise HTTPException(status_code=400, detail="phone_number required")
    otp_service = OTPService(db)
    code = otp_service.create(phone, purpose)
    sms = SMSService()
    await sms.send(phone, f"Your SmartStore verification code is {code}")
    return {"message": "OTP sent"}


@router.post("/verify-otp", tags=["Auth"])
def verify_otp(payload: dict, db: Session = Depends(get_db)):
    phone = payload.get("phone_number")
    code = payload.get("code")
    purpose = payload.get("purpose", "registration")
    if not phone or not code:
        raise HTTPException(status_code=400, detail="phone_number and code required")
    otp_service = OTPService(db)
    if not otp_service.verify(phone, code, purpose):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    return {"verified": True}


@router.post("/forgot-password", tags=["Auth"])
async def forgot_password(payload: dict, db: Session = Depends(get_db)):
    phone = payload.get("phone_number")
    if not phone:
        raise HTTPException(status_code=400, detail="phone_number required")
    otp_service = OTPService(db)
    code = otp_service.create(phone, "password_reset")
    sms = SMSService()
    await sms.send(phone, f"Your SmartStore password reset code is {code}")
    return {"message": "OTP sent"}


@router.post("/reset-password", tags=["Auth"])
def reset_password(payload: dict, db: Session = Depends(get_db)):
    phone = payload.get("phone_number")
    code = payload.get("code")
    new_password = payload.get("new_password")
    if not phone or not code or not new_password:
        raise HTTPException(status_code=400, detail="phone_number, code and new_password required")
    otp_service = OTPService(db)
    if not otp_service.verify(phone, code, "password_reset"):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    from app.core.security import get_password_hash
    from app.models.user import User
    user = db.query(User).filter(User.phone_number == phone).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.password_hash = get_password_hash(new_password)
    db.commit()
    return {"message": "Password reset successful"}
