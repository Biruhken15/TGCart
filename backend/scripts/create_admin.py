import uuid
from app.db.session import SessionLocal
from app.models.user import User
from app.models.store import StoreInfo  # noqa: F401 register mapper
from app.core.security import get_password_hash

phone = "+251900000000"
password = "Admin@1234"

db = SessionLocal()
existing = db.query(User).filter(User.phone_number == phone).first()
if existing:
    existing.role = "admin"
    existing.password_hash = get_password_hash(password)
    db.commit()
    print("Updated existing user to admin:", phone)
else:
    admin = User(
        id=uuid.uuid4(),
        first_name="Admin",
        last_name="User",
        email="admin@smartstore.com",
        phone_number=phone,
        password_hash=get_password_hash(password),
        role="admin",
        is_active=True,
        is_verified=True,
    )
    db.add(admin)
    db.commit()
    print("Admin created:", phone)
db.close()
