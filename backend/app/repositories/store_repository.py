"""Repository layer for Store persistence (Repository Pattern)."""
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.store import StoreInfo, StoreLegalInfo


class StoreRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, store_id: UUID) -> StoreInfo | None:
        return self.db.query(StoreInfo).filter(StoreInfo.id == store_id).first()

    def get_by_user(self, user_id: UUID) -> StoreInfo | None:
        return self.db.query(StoreInfo).filter(StoreInfo.user_id == user_id).first()

    def get_pending(self) -> list[StoreInfo]:
        return self.db.query(StoreInfo).filter(StoreInfo.approval_status == "pending").all()

    def create_info(self, store: StoreInfo) -> StoreInfo:
        self.db.add(store)
        self.db.commit()
        self.db.refresh(store)
        return store

    def create_legal(self, legal: StoreLegalInfo) -> StoreLegalInfo:
        self.db.add(legal)
        self.db.commit()
        self.db.refresh(legal)
        return legal

    def update_approval(self, store: StoreInfo) -> StoreInfo:
        self.db.commit()
        self.db.refresh(store)
        return store
