"""Abstract base class for SMS providers."""

from abc import ABC, abstractmethod


class SMSProvider(ABC):
    """Interface every SMS provider must implement.

    Providers are intentionally stateless and async so SMS delivery never
    blocks the request thread (high performance).
    """

    @abstractmethod
    async def send(self, phone: str, message: str) -> bool:
        """Send an SMS message to ``phone``.

        Returns:
            True if the provider accepted the message for delivery, False
            otherwise (e.g. misconfigured credentials or network failure).
        """
        raise NotImplementedError
