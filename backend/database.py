import os

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

Base = declarative_base()


# Load environment variables from .env
load_dotenv()

# Get database URL
DATABASE_URL = os.getenv("DATABASE_URL")

# Check if database URL exists
if not DATABASE_URL:
    raise ValueError("DATABASE_URL not found in .env file")


# Create database engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# Create database sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# Get database session
def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()

# Test database connection
def test_connection():

    with engine.connect() as connection:

        result = connection.execute(text("SELECT 1"))

        print("Database connected successfully!")
        print("Test result:", result.scalar())
