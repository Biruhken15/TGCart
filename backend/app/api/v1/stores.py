"""Store management API routes: store creation, legal info, admin approval."""

from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.schemas.store import (
    StoreInfoCreate,
    StoreInfoOut,
    StoreLegalInfoCreate,
    StoreLegalInfoOut,
    StoreApproval,
    StoreWithLegal,
)
from app.services.store_service import StoreService

router = APIRouter()


def _get_store_service(db: Session = Depends(get_db)) -> StoreService:
    return StoreService(db)


# ------------------------------------------------------------------ #
# Merchant-facing routes
# ------------------------------------------------------------------ #
@router.get("/approved", response_model=list[StoreWithLegal], tags=["Stores"])
def list_approved_stores(
    store_service: StoreService = Depends(_get_store_service),
    skip: int = Query(0, ge=0),
    limit: int = Query(12, ge=1, le=50),
):
    """Public list of approved (verified) stores."""
    return store_service.get_stores(status="approved", skip=skip, limit=limit)["items"]


@router.get("/me", response_model=StoreWithLegal, tags=["Stores"])
def get_my_store(
    current_user: User = Depends(get_current_user),
    store_service: StoreService = Depends(_get_store_service),
):
    """Get the authenticated user's store (info + legal)."""
    store = store_service.get_store_by_user(current_user.id)
    if not store:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No store found. Create a store first.",
        )
    return store


@router.post("/info", response_model=StoreInfoOut, status_code=status.HTTP_201_CREATED, tags=["Stores"])
def create_store_info(
    data: StoreInfoCreate,
    current_user: User = Depends(get_current_user),
    store_service: StoreService = Depends(_get_store_service),
):
    """Step 1: Create store basic information."""
    return store_service.create_store_info(current_user.id, data)


@router.post("/legal", response_model=StoreLegalInfoOut, status_code=status.HTTP_201_CREATED, tags=["Stores"])
def create_store_legal(
    data: StoreLegalInfoCreate,
    current_user: User = Depends(get_current_user),
    store_service: StoreService = Depends(_get_store_service),
):
    """Step 2: Create store legal/business information."""
    store = store_service.get_store_by_user(current_user.id)
    if not store:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Store not found. Complete Step 1 first.",
        )
    return store_service.create_legal_info(store.store_info.id, data)


@router.post("/images/upload", tags=["Stores"])
async def upload_store_image(
    image_type: str = Form(..., description="logo or cover"),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    store_service: StoreService = Depends(_get_store_service),
):
    """Upload a store logo or cover image to Cloudinary."""
    if image_type not in ("logo", "cover", "document"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="image_type must be 'logo' or 'cover'",
        )
    url = await store_service.upload_store_image(file, image_type)
    return {"url": url}