import os
from urllib.parse import urlparse

import jwt
from jwt import PyJWKClient
from dotenv import load_dotenv

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import UserRole


# Load environment variables
load_dotenv()

# Get Neon Auth URLs
AUTH_BASE_URL = os.getenv("NEON_AUTH_BASE_URL")
JWKS_URL = os.getenv("NEON_AUTH_JWKS_URL")

if not AUTH_BASE_URL or not JWKS_URL:
    raise ValueError("Neon Auth URLs not found in .env")


# Get the origin for issuer and audience validation
parsed_url = urlparse(AUTH_BASE_URL)
AUTH_ORIGIN = f"{parsed_url.scheme}://{parsed_url.netloc}"


# Neon public keys client
jwks_client = PyJWKClient(JWKS_URL)


# Read Bearer token from API request
security = HTTPBearer(auto_error=False)


# Verify the logged-in user's token
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required"
        )

    token = credentials.credentials

    try:
        signing_key = jwks_client.get_signing_key_from_jwt(token).key

        payload = jwt.decode(
            token,
            signing_key,
            algorithms=["EdDSA"],
            issuer=AUTH_ORIGIN,
            audience=AUTH_ORIGIN,
            leeway=5
        )

        return payload

    except (jwt.PyJWTError, jwt.PyJWKClientError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        ) 

# Verify whether the logged-in user is an admin
def get_admin_user(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user_role = db.query(UserRole).filter(
        UserRole.user_id == current_user["sub"]
    ).first()

    if not user_role or user_role.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return current_user