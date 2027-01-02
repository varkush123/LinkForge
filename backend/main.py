from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, HttpUrl
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import URL, Click, UserRole

import secrets
import string
from datetime import datetime, timezone
from sqlalchemy import func, cast, Date
from backend.auth import get_current_user, get_admin_user
from sqlalchemy import text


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
    is_public: bool = False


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


# Get the logged-in user's role
@app.get("/api/me/role")
def get_user_role(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user_role = db.query(UserRole).filter(
        UserRole.user_id == current_user["sub"]
    ).first()

    # If no role is assigned, treat the user as a normal user
    if not user_role:
        return {
            "user_id": current_user["sub"],
            "role": "user"
        }

    return {
        "user_id": current_user["sub"],
        "role": user_role.role
    }


# Get logged-in user's ID
@app.get("/api/me")
def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    return {
        "user_id": current_user["sub"]
    }



# Create a short URL
@app.post("/api/shorten")
def shorten_url(
    data: URLRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    original_url = str(data.original_url)

    # Generate a unique short code
    short_code = generate_short_code()

    while db.query(URL).filter(URL.short_code == short_code).first():
        short_code = generate_short_code()

    # Create a new URL record
    new_url = URL(
        original_url=original_url,
        short_code=short_code,
        user_id=current_user["sub"],
        is_public=data.is_public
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

    # Save click information
    new_click = Click(
        url_id=url_data.id
    )

    db.add(new_click)
    db.commit()

    # Redirect to original URL
    return RedirectResponse(url=url_data.original_url)



@app.get("/api/my-urls")
def get_my_urls(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get only the logged-in user's URLs and their click counts
    user_urls = (
        db.query(
            URL,
            func.count(Click.id).label("click_count")
        )
        .outerjoin(Click, URL.id == Click.url_id)
        .filter(URL.user_id == current_user["sub"])
        .group_by(URL.id)
        .all()
    )

    result = []
    total_clicks = 0
    active_urls = 0
    expired_urls = 0

    now = datetime.now(timezone.utc)

    for url, click_count in user_urls:

        # Check URL status
        if url.expires_at <= now:
            status = "Expired"
            expired_urls += 1
        else:
            status = "Active"
            active_urls += 1

        total_clicks += click_count

        result.append({
            "id": url.id,
            "original_url": url.original_url,
            "short_code": url.short_code,
            "is_public": url.is_public,
            "short_url": f"http://127.0.0.1:8000/{url.short_code}",
            "created_at": url.created_at,
            "expires_at": url.expires_at,
            "clicks": click_count,
            "status": status
        })

    return {
        "total_urls": len(result),
        "total_clicks": total_clicks,
        "active_urls": active_urls,
        "expired_urls": expired_urls,
        "urls": result
    }


# Get all public URLs
@app.get("/api/public-urls")
def get_public_urls(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Get only public URLs and their click counts
    public_urls = (
        db.query(
            URL,
            func.count(Click.id).label("click_count")
        )
        .outerjoin(Click, URL.id == Click.url_id)
        .filter(URL.is_public.is_(True))
        .group_by(URL.id)
        .all()
    )

    result = []

    for url, click_count in public_urls:

        # Check URL status
        if url.expires_at <= datetime.now(timezone.utc):
            status = "Expired"
        else:
            status = "Active"

        result.append({
            "id": url.id,
            "original_url": url.original_url,
            "short_code": url.short_code,
            "short_url": f"http://127.0.0.1:8000/{url.short_code}",
            "created_at": url.created_at,
            "expires_at": url.expires_at,
            "clicks": click_count,
            "status": status
        })

    return {
        "total_urls": len(result),
        "urls": result
    }


# Get details of a single URL for preview
@app.get("/api/my-urls/{url_id}")
def get_url_preview(
    url_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    url_data = db.query(URL).filter(
        URL.id == url_id,
        URL.user_id == current_user["sub"]
    ).first()

    if not url_data:
        raise HTTPException(
            status_code=404,
            detail="URL not found"
        )

    now = datetime.now(timezone.utc)

    status = "Expired" if url_data.expires_at <= now else "Active"

    return {
        "id": url_data.id,
        "original_url": url_data.original_url,
        "short_url": f"http://127.0.0.1:8000/{url_data.short_code}",
        "expires_at": url_data.expires_at,
        "status": status
    }


@app.get("/api/public-urls/{url_id}")
def get_public_url_preview(
    url_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Find only public URLs
    url_data = db.query(URL).filter(
        URL.id == url_id,
        URL.is_public.is_(True)
    ).first()

    if not url_data:
        raise HTTPException(
            status_code=404,
            detail="Public URL not found"
        )

    now = datetime.now(timezone.utc)

    status = "Expired" if url_data.expires_at <= now else "Active"

    return {
        "id": url_data.id,
        "original_url": url_data.original_url,
        "short_url": f"http://127.0.0.1:8000/{url_data.short_code}",
        "expires_at": url_data.expires_at,
        "status": status
    }


# Delete a URL
@app.delete("/api/my-urls/{url_id}")
def delete_my_url(
    url_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Find URL owned by the logged-in user
    url_data = db.query(URL).filter(
        URL.id == url_id,
        URL.user_id == current_user["sub"]
    ).first()

    # Check if URL exists
    if not url_data:
        raise HTTPException(
            status_code=404,
            detail="URL not found"
        )

    # Delete related click records first
    db.query(Click).filter(
        Click.url_id == url_id
    ).delete(synchronize_session=False)

    # Delete URL
    db.delete(url_data)
    db.commit()

    return {
        "message": "URL deleted successfully"
    }


# Admin can delete any URL
@app.delete("/api/admin/urls/{url_id}")
def admin_delete_url(
    url_id: int,
    admin_user: dict = Depends(get_admin_user),
    db: Session = Depends(get_db)
):

    # Find URL by ID
    url_data = db.query(URL).filter(
        URL.id == url_id
    ).first()

    # Check if URL exists
    if not url_data:
        raise HTTPException(
            status_code=404,
            detail="URL not found"
        )

    # Delete related click records first
    db.query(Click).filter(
        Click.url_id == url_id
    ).delete(synchronize_session=False)

    # Delete URL
    db.delete(url_data)
    db.commit()

    return {
        "message": "URL deleted successfully"
    }



# Get analytics for all URLs
@app.get("/api/analytics")
def get_analytics(
    admin_user: dict = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    # Get total clicks
    total_clicks = db.query(Click).count()

    # Get total URLs
    total_urls = db.query(URL).count()

    # Get click count for each URL
    url_clicks = (
        db.query(
            URL.id,
            URL.short_code,
            URL.original_url,
            func.count(Click.id).label("total_clicks")
        )
        .outerjoin(Click, URL.id == Click.url_id)
        .group_by(URL.id)
        .all()
    )

    # Prepare URL analytics
    urls = []

    for url in url_clicks:

        urls.append({
            "id": url.id,
            "short_code": url.short_code,
            "short_url": f"http://127.0.0.1:8000/{url.short_code}",
            "original_url": url.original_url,
            "total_clicks": url.total_clicks
        })

    return {
        "total_urls": total_urls,
        "total_clicks": total_clicks,
        "urls": urls
    }


# Get public platform statistics
@app.get("/api/platform-stats")
def get_platform_stats(
    db: Session = Depends(get_db)
):

    # Get total registered users
    total_users = db.execute(
        text('SELECT COUNT(*) FROM neon_auth."user"')
    ).scalar()

    # Get total URLs created
    total_urls = db.query(URL).count()

    # Get total clicks
    total_clicks = db.query(Click).count()

    return {
        "total_users": total_users,
        "total_urls": total_urls,
        "total_clicks": total_clicks
    }


# Get all registered users (Admin only)
@app.get("/api/admin/users")
def get_all_users(
    admin_user: dict = Depends(get_admin_user),
    db: Session = Depends(get_db)
):

    query = text("""
        SELECT
            u.id,
            u.name,
            u.email,
            u."emailVerified",
            u."createdAt",
            u.banned,
            COALESCE(ur.role, 'user') AS app_role
        FROM neon_auth."user" AS u
        LEFT JOIN user_roles AS ur
        ON ur.user_id = u.id::text
        ORDER BY u."createdAt" DESC
    """)
    result = db.execute(query)

    users = []

    for user in result:
        users.append({
            "user_id": str(user.id),
            "name": user.name,
            "email": user.email,
            "email_verified": user.emailVerified,
            "role": user.app_role,
            "created_at": user.createdAt,
            "banned": user.banned
        })

    return {
        "total_users": len(users),
        "users": users
    }



# Get date-wise click analytics
@app.get("/api/analytics/daily")
def get_daily_analytics(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Get daily clicks only for the logged-in user's URLs
    daily_clicks = (
        db.query(
            cast(Click.clicked_at, Date).label("click_date"),
            func.count(Click.id).label("total_clicks")
        )
        .join(URL, Click.url_id == URL.id)
        .filter(URL.user_id == current_user["sub"])
        .group_by(cast(Click.clicked_at, Date))
        .order_by(cast(Click.clicked_at, Date))
        .all()
    )

    # Prepare daily analytics data
    result = []

    for click in daily_clicks:
        result.append({
            "date": str(click.click_date),
            "total_clicks": click.total_clicks
        })

    return {
        "daily_analytics": result
    }


# Get daily analytics for all URLs (Admin)
@app.get("/api/admin/analytics/daily")
def get_admin_daily_analytics(
    admin_user: dict = Depends(get_admin_user),
    db: Session = Depends(get_db)
):

    # Get daily clicks for all users
    daily_clicks = (
        db.query(
            cast(Click.clicked_at, Date).label("click_date"),
            func.count(Click.id).label("total_clicks")
        )
        .group_by(cast(Click.clicked_at, Date))
        .order_by(cast(Click.clicked_at, Date))
        .all()
    )

    # Prepare daily analytics data
    result = []

    for click in daily_clicks:
        result.append({
            "date": str(click.click_date),
            "total_clicks": click.total_clicks
        })

    return {
        "daily_analytics": result
    }