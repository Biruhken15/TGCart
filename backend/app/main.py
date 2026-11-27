"""SmartStore Authentication Backend - FastAPI entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.v1 import admin_users, auth, products, stores, stores_admin, users
from app.core.config import settings
from app.core.dependencies import get_db
from app.db.base import Base
from app.db.session import engine
from app.models import product  # noqa: F401

# Create database tables (for development; use Alembic migrations in production)
try:
    Base.metadata.create_all(bind=engine)
except Exception as exc:  # pragma: no cover - DB may be unavailable at import
    print(f"Warning: could not create tables at startup: {exc}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="SmartStore Auth API",
    description="Authentication service with JWT + Telegram initData validation",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.BACKEND_CORS_ORIGINS.split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "smartstore-auth"}


@app.get("/health", tags=["Health"])
def health(db: Session = Depends(get_db)):
    """Database connectivity check (degrades gracefully if DB is down)."""
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    except Exception as exc:  # pragma: no cover
        return {"status": "degraded", "database": "disconnected", "error": str(exc)}


# Include API routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(users.router, prefix="/api/v1/users", tags=["Users"])
app.include_router(stores.router, prefix="/api/v1/stores", tags=["Stores"])
app.include_router(admin_users.router, prefix="/api/v1/admin", tags=["Admin Users"])
app.include_router(stores_admin.router, prefix="/api/v1/admin/stores", tags=["Admin Stores"])
app.include_router(products.router, prefix="/api/v1/products", tags=["Products"])
