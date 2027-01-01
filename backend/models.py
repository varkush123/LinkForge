from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from datetime import datetime, timedelta, timezone

from backend.database import Base


# URL table
class URL(Base):

    __tablename__ = "urls"

    id = Column(Integer, primary_key=True, index=True)

    original_url = Column(String, nullable=False)

    short_code = Column(String(8), unique=True, index=True, nullable=False)
    user_id = Column(String, nullable=True, index=True)
    is_public = Column(Boolean, default=False, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    expires_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc) + timedelta(days=7)
    )


# Click analytics table
class Click(Base):

    __tablename__ = "clicks"

    id = Column(Integer, primary_key=True, index=True)

    url_id = Column(
        Integer,
        ForeignKey("urls.id"),
        nullable=False
    )

    clicked_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )


# User roles table
class UserRole(Base):

    __tablename__ = "user_roles"

    user_id = Column(String, primary_key=True)

    role = Column(
        String,
        default="user",
        nullable=False
    )