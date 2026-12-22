
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class IncidentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    url: str
    status: str
    severity: str
    failure_reason: Optional[str] = None
    occurrence_count: int
    started_at: datetime
    last_checked_at: datetime
    resolved_at: Optional[datetime] = None
