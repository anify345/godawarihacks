import json
import logging
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_current_user
from app.db.database import get_db
from app.db.schema import RealtimeUpdate, User

router = APIRouter(prefix="/api/realtime", tags=["Realtime"])
logger = logging.getLogger(__name__)


class LiveUpdateCreate(BaseModel):
    body: str = Field(min_length=1, max_length=500)


def _iso(value: datetime) -> str:
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.isoformat().replace("+00:00", "Z")


@router.post("/sealed-query")
def seal_live_query(user: User = Depends(get_current_user)):
    if not settings.realtime_secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Realtime is not configured on this server.",
        )

    request = urllib.request.Request(
        settings.realtime_sealer_url,
        data=json.dumps({"userId": user.id}).encode(),
        headers={
            "Authorization": f"Bearer {settings.realtime_secret}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=5) as response:
            return json.loads(response.read())
    except (urllib.error.URLError, TimeoutError, ValueError) as error:
        logger.exception("Realtime query capability could not be prepared")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Live updates could not be prepared.",
        ) from error


@router.post("/updates", status_code=status.HTTP_201_CREATED)
def create_live_update(
    payload: LiveUpdateCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    update_id = str(uuid.uuid4())
    if db.bind is not None and db.bind.dialect.name == "postgresql":
        row = db.execute(
            text(
                """
                INSERT INTO scamtrace_live_updates (id, owner_id, body)
                VALUES (:id, :owner_id, :body)
                RETURNING id, body, created_at, pg_current_xact_id()::text AS txid
                """
            ),
            {"id": update_id, "owner_id": user.id, "body": payload.body},
        ).mappings().one()
        db.commit()
        return {
            "id": row["id"],
            "body": row["body"],
            "created_at": _iso(row["created_at"]),
            "txid": row["txid"],
        }

    update = RealtimeUpdate(id=update_id, owner_id=user.id, body=payload.body)
    db.add(update)
    db.commit()
    db.refresh(update)
    return {
        "id": update.id,
        "body": update.body,
        "created_at": _iso(update.created_at),
        "txid": None,
    }
