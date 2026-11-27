import uuid
from math import ceil
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.product import Product
from app.models.store import StoreInfo
from app.schemas.product import (
    ProductCreate,
    ProductResponse,
    ProductUpdate,
    ShopProductResponse,
    PaginatedProductResponse,
)
from app.services.store_service import StoreService

router = APIRouter()

def _get_store_service(db: Session = Depends(get_db)):
    return StoreService(db)


def _build_product_response(product: Product, store: StoreInfo) -> ShopProductResponse:
    """Build a ShopProductResponse from Product and StoreInfo models."""
    return {
        "id": product.id,
        "store_id": product.store_id,
        "name": product.name,
        "description": product.description,
        "price": float(product.price),
        "image_url": product.image_url,
        "status": product.status,
        "created_at": product.created_at,
        "updated_at": product.updated_at,
        "store_name": store.store_name,
        "store_category": store.store_category,
        "target_audience": product.target_audience or store.target_audience,
        "store_logo_url": store.store_logo_url,
    }


@router.get("/{product_id}", response_model=ShopProductResponse, tags=["Products"])
def get_product_by_id(
    product_id: uuid.UUID,
    db: Session = Depends(get_db),
):
    """Get a single product by ID with store information."""
    row = (
        db.query(Product, StoreInfo)
        .join(StoreInfo, Product.store_id == StoreInfo.id)
        .filter(Product.id == product_id)
        .filter(StoreInfo.approval_status == "approved")
        .first()
    )
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    product, store = row
    return _build_product_response(product, store)

@router.get("", response_model=PaginatedProductResponse[ShopProductResponse], tags=["Products"])
def list_products(
    db: Session = Depends(get_db),
    category: str | None = Query(None, description="Filter by store category"),
    audience: str | None = Query(None, description="Filter by product target audience (all, men, women, kids)"),
    sort: str | None = Query(None, description="Sort: price-low, price-high, rating, newest"),
    search: str | None = Query(None, description="Search by product name or store name"),
    page: int = Query(1, ge=1, description="Page number (1-based)"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page (max 100)"),
):
    """
    List active products from approved stores with pagination and filtering.

    Performance optimizations:
    - Separate count query using func.count() for accurate total
    - Composite indexes on (status, target_audience, created_at/price) for filter+sort
    - Offset-based pagination with validated page/page_size bounds
    """
    # Base query with required filters
    base_query = (
        db.query(Product, StoreInfo)
        .join(StoreInfo, Product.store_id == StoreInfo.id)
        .filter(StoreInfo.approval_status == "approved")
        .filter(Product.status == "active")
    )

    # Apply optional filters
    if category:
        base_query = base_query.filter(StoreInfo.store_category.ilike(f"%{category}%"))

    if audience:
        base_query = base_query.filter(Product.target_audience.ilike(f"%{audience}%"))

    if search:
        like = f"%{search}%"
        base_query = base_query.filter(
            or_(Product.name.ilike(like), StoreInfo.store_name.ilike(like))
        )

    # Get total count for pagination metadata (executed before limit/offset)
    total = base_query.with_entities(func.count(Product.id)).scalar() or 0

    # Apply sorting with stable secondary sort on created_at for deterministic results
    if sort == "price-low":
        base_query = base_query.order_by(Product.price.asc(), Product.created_at.desc())
    elif sort == "price-high":
        base_query = base_query.order_by(Product.price.desc(), Product.created_at.desc())
    elif sort == "rating":
        base_query = base_query.order_by(Product.created_at.desc())
    else:
        # Default: newest first
        base_query = base_query.order_by(Product.created_at.desc())

    # Apply pagination: offset = (page - 1) * page_size
    offset = (page - 1) * page_size
    rows = base_query.offset(offset).limit(page_size).all()

    # Build response items
    products: list[ShopProductResponse] = []
    for product, store in rows:
        products.append(_build_product_response(product, store))

    # Calculate pagination metadata
    total_pages = ceil(total / page_size) if page_size > 0 else 0
    has_next = page < total_pages
    has_prev = page > 1

    return PaginatedProductResponse[ShopProductResponse](
        items=products,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        has_next=has_next,
        has_prev=has_prev,
    )

@router.get(
    "/categories",
    response_model=list[dict],
    tags=["Products"],
    summary="List product categories",
    description="Fetch the distinct categories of products available on the website.",
)
def list_categories(db: Session = Depends(get_db)):
    """Return distinct store categories with the number of active products."""
    rows = (
        db.query(StoreInfo.store_category, func.count(Product.id))
        .join(Product, Product.store_id == StoreInfo.id)
        .filter(StoreInfo.approval_status == "approved")
        .filter(Product.status == "active")
        .filter(StoreInfo.store_category.isnot(None))
        .group_by(StoreInfo.store_category)
        .all()
    )
    return [{"label": row[0], "value": row[0], "count": row[1]} for row in rows]

@router.get("/me", response_model=list[ProductResponse], tags=["Products"])
def list_my_products(current_user: User = Depends(get_current_user), db: Session = Depends(get_db), store_service: StoreService = Depends(_get_store_service)):
    store = store_service.get_store_by_user(current_user.id)
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    return db.query(Product).filter(Product.store_id == store.store_info.id).all()

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Products"])
def delete_product(product_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db), store_service: StoreService = Depends(_get_store_service)):
    store = store_service.get_store_by_user(current_user.id)
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    product = db.query(Product).filter(Product.id == product_id, Product.store_id == store.store_info.id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return None

@router.put("/{product_id}", response_model=ProductResponse, tags=["Products"])
def update_product(product_id: uuid.UUID, data: ProductUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db), store_service: StoreService = Depends(_get_store_service)):
    store = store_service.get_store_by_user(current_user.id)
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    product = db.query(Product).filter(Product.id == product_id, Product.store_id == store.store_info.id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product
@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED, tags=["Products"])
def create_product(data: ProductCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db), store_service: StoreService = Depends(_get_store_service)):
    store = store_service.get_store_by_user(current_user.id)
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    product = Product(store_id=store.store_info.id, name=data.name, description=data.description, price=data.price, image_url=data.image_url, category=data.category, target_audience=data.target_audience, status=data.status)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product