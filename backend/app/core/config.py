from typing import List, Optional

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = Field(
    validation_alias=AliasChoices(
        "DATABASE_URL",
        "SCAMTRACE_DATABASE_URL",
        "NEON_DATABASE_URL",
    ),
)
    secret_key: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices("SCAMTRACE_SECRET_KEY", "JWT_SECRET"),
    )
    realtime_secret: Optional[str] = Field(default=None, validation_alias="NEON_REALTIME_SECRET")
    realtime_sealer_url: str = Field(
        default="http://127.0.0.1:8002/seal",
        validation_alias="SCAMTRACE_REALTIME_SEALER_URL",
    )
    environment: str = Field(
        default="development",
        validation_alias=AliasChoices("SCAMTRACE_ENV", "APP_ENV"),
    )
    session_ttl_hours: int = Field(default=12, ge=1, le=168, validation_alias="SCAMTRACE_SESSION_TTL_HOURS")
    cookie_secure: bool = Field(default=False, validation_alias="SCAMTRACE_COOKIE_SECURE")
    cors_origins: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        validation_alias="SCAMTRACE_CORS_ORIGINS",
    )
    max_upload_mb: int = Field(default=25, ge=1, le=100, validation_alias="SCAMTRACE_MAX_UPLOAD_MB")

    @property
    def allowed_origins(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    model_config = SettingsConfigDict(
        env_file=("../.env.local", "../.env", ".env"),
        extra="ignore",
    )


settings = Settings()
