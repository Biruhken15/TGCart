from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Optional, List, Generic, TypeVar
import uuid

T = TypeVar("T")

class ProductCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: str
    price: float
    image_url: str
    category: Optional[str] = None
    target_audience: Optional[str] = None
    status: str = "draft"

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    target_audience: Optional[str] = None
    status: Optional[str] = None

class ProductResponse(BaseModel):
    id: uuid.UUID
    store_id: uuid.UUID
    name: str
    description: str
    price: float
    image_url: str
    category: Optional[str] = None
    target_audience: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ShopProductResponse(ProductResponse):
    store_name: str
    store_category: str
    target_audience: str
    store_logo_url: Optional[str] = None

class PaginatedProductResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_prev: bool

    model_config = ConfigDict(from_attributes=True)