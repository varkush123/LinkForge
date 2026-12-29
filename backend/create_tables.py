from backend.database import engine, Base
from backend.models import URL, Click


# Create database tables
Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
