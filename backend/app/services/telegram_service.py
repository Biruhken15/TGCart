"""Telegram-specific helpers (kept separate for modularity)."""

import hashlib
import hmac
from datetime import datetime, timezone

from fastapi import HTTPException, status

from app.core.config import settings


class TelegramService:
    @staticmethod
    def validate_init_data(init_data: str) -> dict:
        """Standalone Telegram initData validator."""
        if not settings.TELEGRAM_BOT_TOKEN:
            raise HTTPException(
                status_code=status.HTTP_503_UNAVAILABLE,
                detail="Telegram bot token not configured",
            )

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

        return params