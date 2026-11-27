"""OTP generation/verification service."""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models.user_otp import UserOTP


class OTPService:
    def __init__(self, db: Session):
        self.db = db

    def _hash(self, code: str) -> str:
        return hashlib.sha256(code.encode()).hexdigest()

    def create(self, phone: str, purpose: str, user_id=None, ttl_minutes: int = 5) -> str:
        code = f"{secrets.randbelow(10000):04d}"
        otp = UserOTP(
            user_id=user_id,
            phone_number=phone,
            otp_hash=self._hash(code),
            purpose=purpose,
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=ttl_minutes),
        )
        self.db.add(otp)
        self.db.commit()
        return code

    def verify(self, phone: str, code: str, purpose: str) -> bool:
        otp = (
            self.db.query(UserOTP)
            .filter(UserOTP.phone_number == phone, UserOTP.purpose == purpose, UserOTP.is_used.is_(False))
            .order_by(UserOTP.created_at.desc())
            .first()
        )
        if not otp:
            return False
        if otp.expires_at < datetime.now(timezone.utc):
            return False
        if otp.attempts >= 5:
            return False
        otp.attempts += 1
        if self._hash(code) != otp.otp_hash:
            self.db.commit()
            return False
        otp.is_used = True
        self.db.commit()
        return True
