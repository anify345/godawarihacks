
from pydantic import BaseModel, ConfigDict, Field
from typing import Optional


class AuthRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=6)


class CaseCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None
    status: str = Field(default="open", max_length=50)


class CaseUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    category: Optional[str] = Field(default=None, min_length=1, max_length=100)
    description: Optional[str] = None
    status: Optional[str] = Field(default=None, max_length=50)


class CaseRecord(CaseCreate):
    model_config = ConfigDict(extra="allow")

    id: str
