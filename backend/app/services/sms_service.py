"""SMS service adapter backed by a pluggable provider registry."""

from app.services.sms_providers.registry import get_provider


class SMSService:
    """Backend-facing SMS service.

    Delegates to the provider selected via the ``SMS_PROVIDER`` setting
    (defaults to SMSEthiopia). Kept async so SMS delivery never blocks the
    request thread. The public :meth:`send` signature is unchanged so existing
    callers (``/send-otp``, ``/forgot-password``) keep working without edits.
    """

    def __init__(self) -> None:
        self.provider = get_provider()

    async def send(self, phone: str, message: str) -> bool:
        """Send an SMS message. Returns True if the provider accepted it."""
        return await self.provider.send(phone, message)

