import hashlib
import json
import re
import secrets
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from urllib.parse import quote, urlsplit

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.security import get_current_user
from app.core.config import settings
from app.db.database import get_db
from app.db.schema import AuditEvent, CaseRecord, EvidenceRecord, User

router = APIRouter(tags=["Workspace"])
CASE_STATUSES = {"Open", "Under Review", "Completed", "Archived"}


class CaseCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=100)
    date: Optional[str] = Field(default=None, max_length=10)
    time: Optional[str] = Field(default=None, max_length=8)
    description: str = Field(min_length=1, max_length=8000)
    platform: Optional[str] = Field(default=None, max_length=200)
    transaction: Optional[str] = Field(default=None, max_length=500)
    contact: Optional[str] = Field(default=None, max_length=500)
    url: Optional[str] = Field(default=None, max_length=2500)
    status: str = "Open"


class CaseUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    category: Optional[str] = Field(default=None, min_length=1, max_length=100)
    date: Optional[str] = Field(default=None, max_length=10)
    time: Optional[str] = Field(default=None, max_length=8)
    description: Optional[str] = Field(default=None, max_length=8000)
    platform: Optional[str] = Field(default=None, max_length=200)
    transaction: Optional[str] = Field(default=None, max_length=500)
    contact: Optional[str] = Field(default=None, max_length=500)
    url: Optional[str] = Field(default=None, max_length=2500)
    status: Optional[str] = Field(default=None, max_length=50)
    notes: Optional[str] = Field(default=None, max_length=20000)
    reports: Optional[int] = Field(default=None, ge=0)
    timeline: Optional[List[Dict[str, Any]]] = None
    findings: Optional[List[Dict[str, Any]]] = None
    audit_event: Optional[str] = Field(default=None, max_length=250)


class EvidenceUpdate(BaseModel):
    category: Optional[str] = Field(default=None, min_length=1, max_length=100)
    description: Optional[str] = Field(default=None, max_length=4000)


class TimelineCreate(BaseModel):
    id: Optional[str] = Field(default=None, max_length=40)
    title: str = Field(min_length=1, max_length=160)
    description: str = Field(default="", max_length=4000)
    date: str = Field(default="", max_length=10)
    time: str = Field(default="", max_length=8)
    approx: bool = False
    evidence: str = Field(default="", max_length=40)


class TimelineUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    description: Optional[str] = Field(default=None, max_length=4000)
    date: Optional[str] = Field(default=None, max_length=10)
    time: Optional[str] = Field(default=None, max_length=8)
    approx: Optional[bool] = None
    evidence: Optional[str] = Field(default=None, max_length=40)


class AuditCreate(BaseModel):
    event: str = Field(min_length=1, max_length=250)
    object_id: Optional[str] = Field(default=None, max_length=100)


class AnalysisInput(BaseModel):
    text: str = Field(min_length=1, max_length=16000)
    save_to_case_id: Optional[str] = None


class UrlAnalysisInput(BaseModel):
    url: str = Field(min_length=1, max_length=2500)
    save_to_case_id: Optional[str] = None
    allow_external_lookup: bool = False


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _iso(value: Optional[datetime]) -> Optional[str]:
    return value.isoformat().replace("+00:00", "Z") if value else None


def _case_id() -> str:
    return f"ST-{secrets.token_hex(4).upper()}"


def _evidence_dict(item: EvidenceRecord) -> dict:
    return {
        "id": item.id,
        "evidence_code": item.id,
        "case_id": item.case_id,
        "file": {
            "name": item.original_filename,
            "type": item.mime_type,
            "size": item.file_size,
        },
        "original_filename": item.original_filename,
        "mime_type": item.mime_type,
        "file_size": item.file_size,
        "category": item.category,
        "description": item.description,
        "eventTime": item.event_time or "",
        "event_timestamp": item.event_time,
        "digest": item.sha256_hash,
        "sha256_hash": item.sha256_hash,
        "uploaded": _iso(item.uploaded_at),
        "uploaded_at": _iso(item.uploaded_at),
        "last_integrity_status": item.integrity_status,
        "last_verified_at": _iso(item.last_verified_at),
    }


def _case_dict(case: CaseRecord) -> dict:
    return {
        "id": case.id,
        "owner_id": case.owner_id,
        "title": case.title,
        "category": case.category,
        "date": case.incident_date or "",
        "time": case.incident_time or "",
        "description": case.description,
        "platform": case.platform or "",
        "transaction": case.transaction or "",
        "contact": case.contact or "",
        "url": case.url or "",
        "status": case.status,
        "notes": case.notes,
        "reports": case.reports,
        "timeline": case.timeline or [],
        "findings": case.findings or [],
        "evidence": [_evidence_dict(item) for item in case.evidence],
        "created": _iso(case.created_at),
        "updated": _iso(case.updated_at),
        "created_at": _iso(case.created_at),
        "updated_at": _iso(case.updated_at),
    }


def _owned_case_by_note(db: Session, user: User, note_id: str) -> CaseRecord:
    """Find a case owned by user whose notes JSON contains the given note_id."""
    cases = db.scalars(
        select(CaseRecord).where(CaseRecord.owner_id == user.id)
    ).all()
    for case in cases:
        raw = case.notes or ""
        if raw and raw.strip():
            try:
                parsed = json.loads(raw)
                if isinstance(parsed, list) and any(n.get("id") == note_id for n in parsed):
                    return case
            except (json.JSONDecodeError, ValueError):
                pass
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")


def _owned_case(db: Session, user: User, case_id: str) -> CaseRecord:
    case = db.scalar(
        select(CaseRecord)
        .options(selectinload(CaseRecord.evidence))
        .where(CaseRecord.id == case_id, CaseRecord.owner_id == user.id)
    )
    if case is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
    return case


def _record_audit(
    db: Session,
    user: User,
    event: str,
    object_id: str,
    case_id: Optional[str],
) -> AuditEvent:
    db.execute(select(User.id).where(User.id == user.id).with_for_update())
    previous = db.scalar(
        select(AuditEvent)
        .where(AuditEvent.owner_id == user.id)
        .order_by(AuditEvent.event_time.desc(), AuditEvent.id.desc())
        .limit(1)
    )
    previous_hash = previous.entry_hash if previous else "Genesis"
    event_time = _now()
    content = {
        "actor": user.name or user.email,
        "event": event,
        "object": object_id,
        "time": event_time.isoformat(),
        "previous": previous_hash,
    }
    entry_hash = hashlib.sha256(
        json.dumps(content, sort_keys=True, separators=(",", ":")).encode("utf-8")
    ).hexdigest()
    audit = AuditEvent(
        id=str(uuid.uuid4()),
        owner_id=user.id,
        case_id=case_id,
        event=event,
        object_id=object_id,
        actor=user.name or user.email,
        event_time=event_time,
        previous_hash=previous_hash,
        entry_hash=entry_hash,
    )
    db.add(audit)
    db.flush()
    return audit


def _audit_dict(item: AuditEvent) -> dict:
    return {
        "id": item.id,
        "case_id": item.case_id,
        "event": item.event,
        "action": item.event,
        "object": item.object_id,
        "object_id": item.object_id,
        "object_type": "case" if item.case_id else "workspace",
        "actor": item.actor,
        "actor_email": item.actor,
        "time": _iso(item.event_time),
        "created_at": _iso(item.event_time),
        "prev": item.previous_hash,
        "previous_hash": item.previous_hash,
        "hash": item.entry_hash,
        "entry_hash": item.entry_hash,
    }


@router.get("/dashboard")
def get_dashboard(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cases = db.scalars(
        select(CaseRecord)
        .options(selectinload(CaseRecord.evidence))
        .where(CaseRecord.owner_id == user.id)
        .order_by(CaseRecord.created_at.desc())
    ).all()
    evidence = [item for case in cases for item in case.evidence]
    audit = db.scalars(
        select(AuditEvent)
        .where(AuditEvent.owner_id == user.id)
        .order_by(AuditEvent.event_time.desc())
        .limit(5)
    ).all()
    return {
        "total_cases": len(cases),
        "total_evidence_files": len(evidence),
        "draft_reports": [],
        "storage_used_bytes": sum(item.file_size for item in evidence),
        "integrity_summary": {
            "match": sum(item.integrity_status == "match" for item in evidence),
            "mismatch": sum(item.integrity_status == "mismatch" for item in evidence),
            "unavailable": 0,
            "not_checked": sum(item.integrity_status == "not_checked" for item in evidence),
        },
        "status_breakdown": {
            status_name: sum(case.status == status_name for case in cases)
            for status_name in sorted(CASE_STATUSES)
        },
        "recent_cases": [_case_dict(case) for case in cases[:5]],
        "recent_evidence": [_evidence_dict(item) for item in evidence[:5]],
        "recent_activity": [_audit_dict(item) for item in audit],
    }


@router.get("/cases")
def list_cases(
    q: Optional[str] = Query(default=None, max_length=200),
    status_filter: Optional[str] = Query(default=None, alias="status", max_length=50),
    category: Optional[str] = Query(default=None, max_length=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = (
        select(CaseRecord)
        .options(selectinload(CaseRecord.evidence))
        .where(CaseRecord.owner_id == user.id)
        .order_by(CaseRecord.updated_at.desc())
    )
    if q:
        query = query.where(
            func.lower(CaseRecord.title).contains(q.strip().lower())
            | func.lower(CaseRecord.id).contains(q.strip().lower())
        )
    if status_filter:
        query = query.where(CaseRecord.status == status_filter)
    if category:
        query = query.where(CaseRecord.category == category)
    return [_case_dict(case) for case in db.scalars(query).all()]


@router.post("/cases", status_code=status.HTTP_201_CREATED)
def create_case(
    payload: CaseCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.status not in CASE_STATUSES:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid case status")
    case = CaseRecord(
        id=_case_id(),
        owner_id=user.id,
        title=payload.title.strip(),
        category=payload.category,
        incident_date=payload.date or None,
        incident_time=payload.time or None,
        description=payload.description.strip(),
        platform=payload.platform or None,
        transaction=payload.transaction or None,
        contact=payload.contact or None,
        url=payload.url or None,
        status=payload.status,
    )
    db.add(case)
    db.flush()
    _record_audit(db, user, "Case created", case.id, case.id)
    db.commit()
    return _case_dict(_owned_case(db, user, case.id))


@router.get("/cases/{case_id}")
def get_case(
    case_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _case_dict(_owned_case(db, user, case_id))


@router.patch("/cases/{case_id}")
def update_case(
    case_id: str,
    payload: CaseUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    updates = payload.model_dump(exclude_unset=True)
    audit_event = updates.pop("audit_event", None)
    if not updates and not audit_event:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields provided")
    if "status" in updates and updates["status"] not in CASE_STATUSES:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid case status")

    field_names = {
        "date": "incident_date",
        "time": "incident_time",
    }
    for name, value in updates.items():
        setattr(case, field_names.get(name, name), value)
    case.updated_at = _now()
    event = audit_event or "Case details updated"
    _record_audit(db, user, event, case.id, case.id)
    db.commit()
    return _case_dict(_owned_case(db, user, case.id))


@router.delete("/cases/{case_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_case(
    case_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    _record_audit(db, user, "Case deleted", case.id, None)
    db.delete(case)
    db.commit()


@router.delete("/workspace")
def delete_workspace(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case_ids = db.scalars(select(CaseRecord.id).where(CaseRecord.owner_id == user.id)).all()
    db.query(CaseRecord).filter(CaseRecord.owner_id == user.id).delete(synchronize_session=False)
    db.query(AuditEvent).filter(AuditEvent.owner_id == user.id).delete(synchronize_session=False)
    db.commit()
    return {"deleted_cases": len(case_ids)}


@router.get("/cases/{case_id}/evidence")
def list_evidence(
    case_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    return [_evidence_dict(item) for item in case.evidence]


@router.post("/cases/{case_id}/evidence", status_code=status.HTTP_201_CREATED)
async def create_evidence(
    case_id: str,
    file: Optional[UploadFile] = File(default=None),
    files: Optional[List[UploadFile]] = File(default=None),
    category: str = Form(default="Other", max_length=100),
    description: str = Form(default="", max_length=4000),
    sha256_hashes: Optional[List[str]] = Form(default=None),
    time: Optional[str] = Form(default=None, max_length=40),
    event_time: Optional[str] = Form(default=None, max_length=40),
    event_timestamp: Optional[str] = Form(default=None, max_length=40),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    uploads = files or ([file] if file else [])
    if not uploads:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Choose at least one file")
    if len(uploads) > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Choose no more than 10 files at a time",
        )
    if sha256_hashes is not None and len(sha256_hashes) != len(uploads):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Provide one SHA-256 digest for each uploaded file",
        )

    records = []
    max_size = settings.max_upload_mb * 1024 * 1024
    for index, upload in enumerate(uploads):
        content = await upload.read(max_size + 1)
        if not content:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The selected file is empty")
        if len(content) > max_size:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"Files must be no larger than {settings.max_upload_mb} MB",
            )
        digest = hashlib.sha256(content).hexdigest()
        if sha256_hashes is not None:
            claimed_digest = sha256_hashes[index].lower()
            if not re.fullmatch(r"[a-f0-9]{64}", claimed_digest):
                db.rollback()
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"The SHA-256 digest for file {index + 1} is invalid",
                )
            if not secrets.compare_digest(digest, claimed_digest):
                db.rollback()
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"The SHA-256 digest for file {index + 1} does not match its content",
                )
        filename = (upload.filename or "evidence").replace("\\", "/").rsplit("/", 1)[-1][:255]
        record = EvidenceRecord(
            id=f"EV-{secrets.token_hex(5).upper()}",
            case_id=case.id,
            owner_id=user.id,
            original_filename=filename,
            mime_type=upload.content_type or "application/octet-stream",
            file_size=len(content),
            category=category,
            description=description,
            event_time=event_time or event_timestamp or time or None,
            sha256_hash=digest,
            content=content,
        )
        db.add(record)
        records.append(record)
        _record_audit(db, user, f"Evidence added ({filename})", record.id, case.id)
    db.commit()
    for record in records:
        db.refresh(record)
    results = [_evidence_dict(record) for record in records]
    return results if files is not None else results[0]


@router.patch("/evidence/{evidence_id}")
def update_evidence(
    evidence_id: str,
    payload: EvidenceUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.scalar(
        select(EvidenceRecord).where(
            EvidenceRecord.id == evidence_id,
            EvidenceRecord.owner_id == user.id,
        )
    )
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence not found")
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields provided")
    for name, value in updates.items():
        setattr(record, name, value)
    _record_audit(db, user, f"Evidence details updated ({record.id})", record.id, record.case_id)
    db.commit()
    db.refresh(record)
    return _evidence_dict(record)


@router.get("/evidence/{evidence_id}/integrity")
def verify_evidence(
    evidence_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.scalar(
        select(EvidenceRecord).where(
            EvidenceRecord.id == evidence_id,
            EvidenceRecord.owner_id == user.id,
        )
    )
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence not found")
    computed = hashlib.sha256(record.content).hexdigest()
    matched = secrets.compare_digest(record.sha256_hash, computed)
    record.integrity_status = "match" if matched else "mismatch"
    record.last_verified_at = _now()
    _record_audit(
        db,
        user,
        f"Integrity check {'matched' if matched else 'did not match'} ({record.id})",
        record.id,
        record.case_id,
    )
    db.commit()
    return {
        "id": record.id,
        "evidence_code": record.id,
        "status": record.integrity_status,
        "matched": matched,
        "recorded_sha256": record.sha256_hash,
        "computed_sha256": computed,
        "explanation": (
            "The stored file matches its recorded SHA-256 digest."
            if matched
            else "The stored file does not match its recorded SHA-256 digest."
        ),
        "verified_at": _iso(record.last_verified_at),
    }


@router.get("/evidence/{evidence_id}/download")
def download_evidence(
    evidence_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.scalar(
        select(EvidenceRecord).where(
            EvidenceRecord.id == evidence_id,
            EvidenceRecord.owner_id == user.id,
        )
    )
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence not found")
    _record_audit(db, user, f"Original downloaded ({record.id})", record.id, record.case_id)
    db.commit()
    return Response(
        content=record.content,
        media_type=record.mime_type,
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(record.original_filename)}",
            "Content-Length": str(record.file_size),
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.get("/evidence/{evidence_id}/content")
def get_evidence_content(
    evidence_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.scalar(
        select(EvidenceRecord).where(
            EvidenceRecord.id == evidence_id,
            EvidenceRecord.owner_id == user.id,
        )
    )
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence not found")
    return Response(
        content=record.content,
        media_type=record.mime_type,
        headers={"X-Content-Type-Options": "nosniff"},
    )


@router.delete("/evidence/{evidence_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_evidence(
    evidence_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.scalar(
        select(EvidenceRecord).where(
            EvidenceRecord.id == evidence_id,
            EvidenceRecord.owner_id == user.id,
        )
    )
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence not found")
    _record_audit(db, user, f"Evidence deleted ({record.id})", record.id, record.case_id)
    db.delete(record)
    db.commit()


@router.get("/cases/{case_id}/timeline")
def list_timeline(
    case_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _owned_case(db, user, case_id).timeline or []


@router.post("/cases/{case_id}/timeline", status_code=status.HTTP_201_CREATED)
def create_timeline_event(
    case_id: str,
    payload: TimelineCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    event = payload.model_dump()
    event["id"] = event["id"] or str(uuid.uuid4())
    event["recorded"] = _iso(_now())
    events = list(case.timeline or [])
    events.append(event)
    case.timeline = events
    case.updated_at = _now()
    _record_audit(db, user, "Timeline event added", event["id"], case.id)
    db.commit()
    return event


@router.patch("/timeline/{timeline_id}")
def update_timeline_event(
    timeline_id: str,
    payload: TimelineUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cases = db.scalars(select(CaseRecord).where(CaseRecord.owner_id == user.id)).all()
    case = next((item for item in cases if any(event.get("id") == timeline_id for event in item.timeline or [])), None)
    if case is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Timeline event not found")
    updates = payload.model_dump(exclude_unset=True)
    events = [dict(event) for event in case.timeline or []]
    event = next(item for item in events if item.get("id") == timeline_id)
    event.update(updates)
    case.timeline = events
    case.updated_at = _now()
    _record_audit(db, user, "Timeline event updated", timeline_id, case.id)
    db.commit()
    return event


@router.delete("/timeline/{timeline_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_timeline_event(
    timeline_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cases = db.scalars(select(CaseRecord).where(CaseRecord.owner_id == user.id)).all()
    case = next((item for item in cases if any(event.get("id") == timeline_id for event in item.timeline or [])), None)
    if case is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Timeline event not found")
    case.timeline = [dict(event) for event in case.timeline if event.get("id") != timeline_id]
    case.updated_at = _now()
    _record_audit(db, user, "Timeline event deleted", timeline_id, case.id)
    db.commit()


@router.get("/cases/{case_id}/findings")
def list_findings(
    case_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _owned_case(db, user, case_id).findings or []


@router.get("/cases/{case_id}/audit")
def list_case_audit(
    case_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _owned_case(db, user, case_id)
    entries = db.scalars(
        select(AuditEvent)
        .where(AuditEvent.owner_id == user.id, AuditEvent.case_id == case_id)
        .order_by(AuditEvent.event_time.asc(), AuditEvent.id.asc())
    ).all()
    return [_audit_dict(item) for item in entries]


@router.get("/audit")
def list_audit(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entries = db.scalars(
        select(AuditEvent)
        .where(AuditEvent.owner_id == user.id)
        .order_by(AuditEvent.event_time.asc(), AuditEvent.id.asc())
    ).all()
    return [_audit_dict(item) for item in entries]


@router.get("/cases/{case_id}/notes")
def get_case_notes(
    case_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    raw = case.notes or ""
    if raw and raw.strip():
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, list):
                return parsed
        except (json.JSONDecodeError, ValueError):
            pass
    return []


@router.post("/cases/{case_id}/notes", status_code=status.HTTP_201_CREATED)
def create_note(
    case_id: str,
    payload: dict,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    note = {
        "id": str(uuid.uuid4()),
        "title": payload.get("title", "Case note"),
        "body": payload.get("body", ""),
        "created_at": _now().isoformat(),
    }
    # case.notes is a Text column holding a JSON array string
    existing = []
    raw = case.notes or ""
    if raw and raw.strip():
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, list):
                existing = parsed
        except (json.JSONDecodeError, ValueError):
            existing = []
    existing.append(note)
    case.notes = json.dumps(existing)
    case.updated_at = _now()
    _record_audit(db, user, f"Note added to case {case_id}", case.id, case.id)
    db.commit()
    return json.loads(case.notes) if json.loads(case.notes) else []


@router.delete("/notes/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(
    note_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case_by_note(db, user, note_id)
    existing = []
    raw = case.notes or ""
    if raw and raw.strip():
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, list):
                existing = parsed
        except (json.JSONDecodeError, ValueError):
            existing = []
    filtered = [note for note in existing if note["id"] != note_id]
    case.notes = json.dumps(filtered)
    case.updated_at = _now()
    _record_audit(db, user, f"Note {note_id} deleted", case.id, case.id)
    db.commit()
    return None


@router.post("/cases/{case_id}/audit", status_code=status.HTTP_201_CREATED)
def create_audit_event(
    case_id: str,
    payload: AuditCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    item = _record_audit(db, user, payload.event, payload.object_id or case.id, case.id)
    db.commit()
    db.refresh(item)
    return _audit_dict(item)


def _analyse(text: str, mode: str) -> dict:
    urls = [text.strip()] if mode == "url" else re.findall(
        r"(?:https?://|www\.)[^\s<>\"']+",
        text,
        re.IGNORECASE,
    )
    urls = [re.sub(r"[.,!?;)]+$", "", value) for value in urls]
    domains: List[str] = []
    structures: List[str] = []
    reasons: List[str] = []
    score = 0

    def add_reason(message: str, weight: int = 1) -> None:
        nonlocal score
        if message not in reasons:
            reasons.append(message)
            score += weight

    if mode == "message":
        for label, pattern in (
            ("Urgency or pressure", r"\b(urgent|immediately|act now|final warning|expires?|suspended?)\b"),
            ("Requests for sensitive information", r"\b(otp|one.time password|password|pin|verification code)\b"),
            ("Prize or money language", r"\b(claim|lottery|prize|winner|processing fee)\b"),
        ):
            if re.search(pattern, text, re.IGNORECASE):
                add_reason(label)

    valid = 0
    for raw in urls:
        candidate = raw if re.match(r"^[a-z][a-z\d+.-]*:", raw, re.IGNORECASE) else f"https://{raw}"
        try:
            parsed = urlsplit(candidate)
            host = parsed.hostname
            port = parsed.port
        except ValueError:
            add_reason("A URL could not be parsed as an HTTP or HTTPS address.")
            continue
        if parsed.scheme not in {"http", "https"} or not host or "." not in host and ":" not in host:
            add_reason("A URL could not be parsed as an HTTP or HTTPS address.")
            continue
        valid += 1
        domains.append(host)
        structures.append(
            f"{parsed.scheme} · {host}{f':{port}' if port else ''} · Path: {parsed.path or '/'}"
            f"{' · Query present' if parsed.query else ''}{' · Fragment present' if parsed.fragment else ''}"
        )
        if parsed.scheme == "http":
            add_reason("Uses unencrypted HTTP")
        if re.search(r"(^|\.)xn--", host, re.IGNORECASE):
            add_reason("Contains an internationalised domain label (Punycode)")
        if re.fullmatch(r"\d+\.\d+\.\d+\.\d+|\[.*\]", host):
            add_reason("Uses an IP address instead of a named domain", 2)
        if len(host.split(".")) > 4:
            add_reason("Contains several nested subdomains")
        if parsed.username or parsed.password:
            add_reason("Contains user information before the host", 2)
        if re.search(r"(verify|login|account|wallet|update)", parsed.path, re.IGNORECASE):
            add_reason("Path uses account or verification wording")

    risk = (
        "Inconclusive"
        if mode == "url" and not valid
        else "High Risk"
        if score >= 4
        else "Medium Risk"
        if score >= 2
        else "Low Risk"
        if score or valid
        else "Inconclusive"
    )
    return {
        "input": text,
        "urls": urls,
        "domains": list(dict.fromkeys(domains)),
        "structures": structures,
        "reasons": reasons,
        "risk": risk,
    }


def _save_analysis(
    result: dict,
    case_id: Optional[str],
    user: User,
    db: Session,
) -> Optional[str]:
    if not case_id:
        return None
    case = _owned_case(db, user, case_id)
    case.findings = [*(case.findings or []), result]
    case.updated_at = _now()
    _record_audit(db, user, "Threat analysis attached", case.id, case.id)
    db.commit()
    return case.id


@router.post("/analysis/message")
def analyse_message(
    payload: AnalysisInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    result = _analyse(payload.text, "message")
    result["saved_to_case_id"] = _save_analysis(result, payload.save_to_case_id, user, db)
    return result


@router.post("/analysis/url")
def analyse_url(
    payload: UrlAnalysisInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.allow_external_lookup:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="External URL lookups are disabled",
        )
    result = _analyse(payload.url, "url")
    result["saved_to_case_id"] = _save_analysis(result, payload.save_to_case_id, user, db)
    return result


@router.post("/cases/{case_id}/indicators")
def create_indicator(
    case_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    case = _owned_case(db, user, case_id)
    indicator = {
        "id": str(uuid.uuid4()),
        "indicator_type": "phone",  # default, would come from request
        "value": "",  # would come from request
        "risk_level": "informational",  # default
        "context": "",  # would come from request
    }
    case.findings = [*(case.findings or []), indicator]
    case.updated_at = _now()
    _record_audit(db, user, f"Indicator added to case {case.id}", indicator["id"], case.id)
    db.commit()
    return indicator
