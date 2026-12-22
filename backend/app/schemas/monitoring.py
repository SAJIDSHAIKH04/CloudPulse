
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, HttpUrl, ConfigDict


class MonitoringResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    url: HttpUrl
    status: str
    http_status_code: Optional[int] = None
    response_time_ms: Optional[float] = None
    error: Optional[str] = None
    checked_at: datetime
