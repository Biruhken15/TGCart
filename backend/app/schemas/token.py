"""Pydantic schemas for token payload data."""

from pydantic import BaseModel


class TokenData(BaseModel):
    user_id: str | None = None