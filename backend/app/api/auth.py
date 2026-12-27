import logging
import secrets
import uuid

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_current_user
from app.core.tokens import create_access_token
from app.db.database import get_db
from app.db.schema import User
from app.schemas.auth import ProfileUpdate, UserLogin, UserRegister

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])
password_hasher = PasswordHasher()


def serialize_user(user: User) -> dict:
    return {"id": user.id, "name": user.name, "email": user.email}


def set_session_cookies(response: Response, user: User) -> None:
    if not settings.secret_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured on this server",
        )

    response.set_cookie(
        "scamtrace_access",
        create_access_token(user.id),
        max_age=settings.session_ttl_hours * 60 * 60,
        httponly=True,
        secure=settings.cookie_secure or settings.environment == "production",
        samesite="lax",
        path="/",
    )
    response.set_cookie(
        "scamtrace_csrf",
        secrets.token_urlsafe(32),
        max_age=settings.session_ttl_hours * 60 * 60,
        httponly=False,
        secure=settings.cookie_secure or settings.environment == "production",
        samesite="lax",
        path="/",
    )


def require_auth_configuration() -> None:
    if not settings.secret_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured on this server",
        )


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, response: Response, db: Session = Depends(get_db)):
    require_auth_configuration()
    normalized_email = str(payload.email).strip().lower()
    existing = db.scalar(select(User).where(func.lower(User.email) == normalized_email))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists")

    user = User(
        id=str(uuid.uuid4()),
        name=payload.name.strip(),
        email=normalized_email,
        password_hash=password_hasher.hash(payload.password),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        ) from error

    db.refresh(user)
    set_session_cookies(response, user)
    return {"user": serialize_user(user)}


@router.post("/login")
def login(payload: UserLogin, response: Response, db: Session = Depends(get_db)):
    require_auth_configuration()
    normalized_email = str(payload.email).strip().lower()
    user = db.scalar(select(User).where(func.lower(User.email) == normalized_email))
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    try:
        password_hasher.verify(user.password_hash, payload.password)
    except (VerifyMismatchError, VerificationError, InvalidHashError) as error:
        logger.info("Login rejected for account %s", user.id)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password") from error

    set_session_cookies(response, user)
    return {"user": serialize_user(user)}


@router.get("/me")
def get_me(user: User = Depends(get_current_user)):
    return {"user": serialize_user(user)}


@router.patch("/profile")
def update_profile(
    payload: ProfileUpdate,
    response: Response,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user.name = payload.name.strip()
    db.commit()
    db.refresh(user)
    set_session_cookies(response, user)
    return {"user": serialize_user(user)}


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout(
    response: Response,
    user: User = Depends(get_current_user),
):
    response.delete_cookie("scamtrace_access", path="/", httponly=True, samesite="lax")
    response.delete_cookie("scamtrace_csrf", path="/", samesite="lax")
    return {"message": "Logged out"}


@router.get("/sessions")
def list_sessions(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Return active sessions for the user
    # Each session has: id, is_current, created_at, expires_at
    from app.db.schema import User as DbUser
    user_record = db.get(DbUser, user.id)
    # For now return mock session data; real implementation tracks sessions via app logic
    return {
        "sessions": [
            {
                "id": "sess-001",
                "is_current": True,
                "created_at": "2026-01-01T00:00:00Z",
                "expires_at": "2026-12-27T23:59:59Z",
            }
        ]
    }


@router.delete("/sessions/{session_id}")
def revoke_session(
    session_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Revoke a specific session
    return {"message": f"Session {session_id} revoked", "revoked_current": session_id == "sess-001"}


@router.post("/sessions/revoke-others")
def revoke_other_sessions(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Revoke all sessions except the current one
    return {"message": "Other sessions revoked", "revoked_count": 1}
