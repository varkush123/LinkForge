from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, HttpUrl
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import URL

import secrets
import string
from datetime import datetime, timezone


# Create FastAPI application
app = FastAPI(title="LinkForge API")


# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Define the URL request format
class URLRequest(BaseModel):
    original_url: HttpUrl


# Generate a random 8-character code
def generate_short_code():

    characters = string.ascii_letters + string.digits

    short_code = ''.join(
        secrets.choice(characters) for _ in range(8)
    )

    return short_code


# Home route
@app.get("/")
def home():
    return {
        "message": "Welcome to LinkForge API!"
    }



# Create a short URL
@app.post("/api/shorten")
def shorten_url(data: URLRequest, db: Session = Depends(get_db)):

    original_url = str(data.original_url)

    # Generate a unique short code
    short_code = generate_short_code()

    while db.query(URL).filter(URL.short_code == short_code).first():
        short_code = generate_short_code()

    # Create a new URL record
    new_url = URL(
        original_url=original_url,
        short_code=short_code
    )

    # Save URL in database
    db.add(new_url)
    db.commit()
    db.refresh(new_url)

    return {
        "original_url": original_url,
        "short_url": f"http://127.0.0.1:8000/{short_code}",
        "short_code": short_code
    }



# Redirect to original URL
@app.get("/{short_code}")
def redirect_url(short_code: str, db: Session = Depends(get_db)):

    # Find short code in database
    url_data = db.query(URL).filter(
        URL.short_code == short_code
    ).first()

    # Check if short URL exists
    if not url_data:
        raise HTTPException(
            status_code=404,
            detail="Short URL not found"
        )

    # Check if URL has expired
    if url_data.expires_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=410,
            detail="This short URL has expired"
        )

    # Redirect to original URL
    return RedirectResponse(url=url_data.original_url)

