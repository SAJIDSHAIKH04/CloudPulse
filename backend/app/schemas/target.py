
from datetime import datetime

from pydantic import BaseModel, HttpUrl, ConfigDict, Field


# Used when a user registers a new website
class MonitorTargetCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    url: HttpUrl
    interval_seconds: int = Field(default=60, ge=30, le=3600)


# Used when displaying a website
class MonitorTargetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    url: str
    interval_seconds: int
    is_active: bool
    created_at: datetime
    updated_at: datetime


# Used when updating website configuration
class MonitorTargetUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    url: HttpUrl | None = None
    interval_seconds: int | None = Field(default=None, ge=30, le=3600)
    is_active: bool | None = None
