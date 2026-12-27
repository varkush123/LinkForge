from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime, timedelta, timezone

from backend.database import Base



# URL table
class URL(Base):

    __tablename__ = "urls"

    id = Column(Integer, primary_key=True, index=True)

    original_url = Column(String, nullable=False)

    short_code = Column(String(8), unique=True, index=True, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    expires_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc) + timedelta(days=7)
    )
