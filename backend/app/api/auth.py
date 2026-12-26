import logging

from fastapi import APIRouter, HTTPException
from supabase import AuthApiError

from app.db.supabase import supabase
from app.models import AuthRequest
from app.schemas.auth import UserRegister, UserLogin

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup", status_code=201)
def signup(user: AuthRequest):
    try:
        response = supabase.auth.sign_up({
            "email": user.email,
            "password": user.password
        })

        if not response.user:
            raise HTTPException(status_code=400, detail="Registration failed")

        return {
            "user": {
                "id": str(response.user.id),
                "email": response.user.email,
            },
            "session": bool(response.session),
        }

    except AuthApiError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.post("/register")
def register(user: UserRegister):
    try:
        response = supabase.auth.sign_up({
            "email": user.email,
            "password": user.password
        })

        if not response.user:
            raise HTTPException(
                status_code=400,
                detail="Registration failed"
            )

        return {
            "message": "Registration successful. Check your email if verification is required.",
            "user_id": str(response.user.id)
        }

    except AuthApiError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.post("/login")
def login(user: UserLogin):
    try:
        response = supabase.auth.sign_in_with_password({
            "email": user.email,
            "password": user.password
        })

        if not response.session:
            raise HTTPException(
                status_code=401,
                detail="Login failed or email verification is required"
            )
        if not response.user:
            raise HTTPException(
                status_code=401,
                detail="Login failed or email verification is required"
            )

        return {
            "message": "Login successful",
            "user_id": str(response.user.id),
            "access_token": response.session.access_token,
            "refresh_token": response.session.refresh_token,
            "token_type": "bearer",
            "expires_in": response.session.expires_in,
            "user": {
                "id": str(response.user.id),
                "email": response.user.email,
            },
        }

    except AuthApiError as error:
        logger.warning(
            "Supabase login rejected (status=%s, code=%s)",
            error.status,
            error.code,
        )
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        ) from error