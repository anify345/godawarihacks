from fastapi import FastAPI, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from app.api.auth import router as auth_router

from app.db.supabase import supabase, supabase_admin
from app.models import AuthRequest, CaseCreate, CaseUpdate
from app.api.test import router as test_router

app.include_router(test_router)
app = FastAPI(
    title="SCAMTRACE API",
    description="Digital Incident Evidence Management Platform",
    version="1.0.0"
)
app.include_router(auth_router)
# Local React development
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to SCAMTRACE API"
    }


@app.get("/health")
def health():
    return {
        "status": "running",
        "application": "SCAMTRACE"
    }


@app.get("/health/supabase")
def supabase_health():
    try:
        # Test whether the cases table is accessible
        supabase_admin.table("cases").select("id").limit(1).execute()

        return {
            "status": "connected",
            "database": "Supabase",
            "table": "cases"
        }

    except Exception as error:
        return {
            "status": "error",
            "message": str(error)
        }


def get_user_id(authorization: Optional[str] = Header(default=None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )

    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )

    try:
        response = supabase.auth.get_user(token)
        if not response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            )
        return str(response.user.id)
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        ) from error


@app.post("/auth/signup", status_code=status.HTTP_201_CREATED)
def signup(payload: AuthRequest):
    try:
        response = supabase.auth.sign_up(
            {"email": payload.email, "password": payload.password}
        )
        if not response.user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unable to create account",
            )
        return {
            "user": {"id": str(response.user.id), "email": response.user.email},
            "session": bool(response.session),
        }
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error


@app.post("/auth/login")
def login(payload: AuthRequest):
    try:
        response = supabase.auth.sign_in_with_password(
            {"email": payload.email, "password": payload.password}
        )
        if not response.session:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )
        return {
            "access_token": response.session.access_token,
            "refresh_token": response.session.refresh_token,
            "token_type": "bearer",
            "expires_in": response.session.expires_in,
            "user": {
                "id": str(response.user.id),
                "email": response.user.email,
            },
        }
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        ) from error


@app.get("/cases")
def list_cases(authorization: Optional[str] = Header(default=None)):
    user_id = get_user_id(authorization)
    try:
        response = (
            supabase_admin.table("cases")
            .select("*")
            .eq("owner_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        return {"cases": response.data}
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to load cases: {error}",
        ) from error


@app.post("/cases", status_code=status.HTTP_201_CREATED)
def create_case(
    payload: CaseCreate,
    authorization: Optional[str] = Header(default=None),
):
    user_id = get_user_id(authorization)
    try:
        record = payload.model_dump()
        record["owner_id"] = user_id
        response = supabase_admin.table("cases").insert(record).execute()
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Case was not created",
            )
        return response.data[0]
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to create case: {error}",
        ) from error


@app.get("/cases/{case_id}")
def get_case(
    case_id: str,
    authorization: Optional[str] = Header(default=None),
):
    user_id = get_user_id(authorization)
    try:
        response = (
            supabase_admin.table("cases")
            .select("*")
            .eq("id", case_id)
            .eq("owner_id", user_id)
            .maybe_single()
            .execute()
        )
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Case not found",
            )
        return response.data
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to load case: {error}",
        ) from error


@app.patch("/cases/{case_id}")
def update_case(
    case_id: str,
    payload: CaseUpdate,
    authorization: Optional[str] = Header(default=None),
):
    user_id = get_user_id(authorization)
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided",
        )

    try:
        response = (
            supabase_admin.table("cases")
            .update(updates)
            .eq("id", case_id)
            .eq("owner_id", user_id)
            .execute()
        )
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Case not found",
            )
        return response.data[0]
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to update case: {error}",
        ) from error


@app.delete("/cases/{case_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_case(
    case_id: str,
    authorization: Optional[str] = Header(default=None),
):
    user_id = get_user_id(authorization)
    try:
        response = (
            supabase_admin.table("cases")
            .delete()
            .eq("id", case_id)
            .eq("owner_id", user_id)
            .execute()
        )
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Case not found",
            )
        return None
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to delete case: {error}",
        ) from error