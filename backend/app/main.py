import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.api.auth import router as auth_router
from app.api.cases import router as workspace_router
from app.api.realtime import router as realtime_router
from app.core.config import settings
from app.db.database import Base, engine
from app.db import schema  # noqa: F401 - registers ORM tables before create_all

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if not settings.secret_key and settings.environment.lower() == "production":
        raise RuntimeError("SCAMTRACE_SECRET_KEY must be configured in production")
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="SCAMTRACE API",
    description="Authenticated incident cases, evidence, timeline, analysis, and audit history backed by Neon.",
    version="2.0.0",
    lifespan=lifespan,
)
app.include_router(auth_router)
app.include_router(workspace_router)
app.include_router(realtime_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-CSRF-Token", "Authorization"],
)


@app.get("/")
def home():
    return {"message": "Welcome to SCAMTRACE API"}


@app.get("/health")
def health():
    return {"status": "running", "application": "SCAMTRACE"}


@app.get("/health/database")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"status": "connected", "database": engine.dialect.name}
    except SQLAlchemyError as error:
        logger.exception("Database health check failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection check failed",
        ) from error
