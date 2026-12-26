from fastapi import APIRouter, Depends

from app.core.security import get_current_user

router = APIRouter(prefix="/test", tags=["Protected Routes"])


@router.get("/profile")
def profile(user=Depends(get_current_user)):
    return {
        "message": "Authentication successful",
        "user_id": str(user.id),
        "email": user.email
    }