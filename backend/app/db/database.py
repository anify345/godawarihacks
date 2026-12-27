
from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings


database_url = settings.database_url

if not database_url:
    raise RuntimeError(
        "SCAMTRACE_DATABASE_URL is missing. "
        "Configure your Neon PostgreSQL connection string."
    )

# Normalize PostgreSQL connection URLs for psycopg 3.
if database_url.startswith("postgres://"):
    database_url = database_url.replace(
        "postgres://",
        "postgresql+psycopg://",
        1
    )
elif database_url.startswith("postgresql://"):
    database_url = database_url.replace(
        "postgresql://",
        "postgresql+psycopg://",
        1
    )

if not database_url.startswith("postgresql+psycopg://"):
    raise RuntimeError(
        "SCAMTRACE_DATABASE_URL must use Neon PostgreSQL."
    )

engine = create_engine(
    database_url,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
