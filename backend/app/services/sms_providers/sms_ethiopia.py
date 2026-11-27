"""SMSEthiopia SMS provider implementation."""

import httpx

from app.services.sms_providers.base import SMSProvider


class SmsEthiopiaProvider(SMSProvider):
    """SMSEthiopia HTTP JSON API provider.

    Uses ``SMS_API_KEY`` (``KEY`` header), ``SMS_API_URL`` and
    ``SMS_SENDER_NAME`` from the environment/configuration.
    """

    def __init__(self, api_key: str, api_url: str, sender: str) -> None:
        self.api_key = api_key
        self.api_url = api_url
        self.sender = sender

    async def send(self, phone: str, message: str) -> bool:
        if not self.api_key:
            return False
        payload = {"msisdn": phone, "text": message, "sender": self.sender}
        headers = {"KEY": self.api_key, "Content-Type": "application/json"}
        async with httpx.AsyncClient(timeout=10) as client:
            try:
                r = await client.post(self.api_url, json=payload, headers=headers)
                return r.status_code < 300
            except httpx.RequestError:
                return False
