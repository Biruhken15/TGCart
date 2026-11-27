"""SMS provider registry / factory.

Resolves the provider selected through the ``SMS_PROVIDER`` setting and
instantiates it. New providers (Twilio, Africa's Talking, etc.) can be added
here or registered at runtime via :func:`register_provider` without modifying
any existing code (open / closed principle).
"""

from typing import Dict, Type

from app.core.config import settings
from app.services.sms_providers.base import SMSProvider
from app.services.sms_providers.sms_ethiopia import SmsEthiopiaProvider

_PROVIDERS: Dict[str, Type[SMSProvider]] = {
    "smsethiopia": SmsEthiopiaProvider,
}


def get_provider() -> SMSProvider:
    """Resolve and instantiate the configured SMS provider."""
    provider_name = (settings.SMS_PROVIDER or "smsethiopia").strip().lower()
    provider_cls = _PROVIDERS.get(provider_name)
    if provider_cls is None:
        raise ValueError(f"Unsupported SMS_PROVIDER: {provider_name!r}")
    return provider_cls(
        api_key=settings.SMS_API_KEY,
        api_url=settings.SMS_API_URL,
        sender=settings.SMS_SENDER_NAME,
    )


def register_provider(name: str, provider_cls: Type[SMSProvider]) -> None:
    """Register an additional SMS provider (e.g. Twilio, Africa's Talking)."""
    _PROVIDERS[name.strip().lower()] = provider_cls
