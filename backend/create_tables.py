from backend.database import engine, Base
from backend.models import URL


# Create database tables
Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
