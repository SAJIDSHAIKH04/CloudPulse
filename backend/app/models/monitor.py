
from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, Float, Text, DateTime

from app.database import Base


class MonitoringResult(Base):
    __tablename__ = "monitoring_results"

    id = Column(Integer, primary_key=True, index=True)

    url = Column(String(2048), nullable=False)

    status = Column(String(20), nullable=False)

    http_status_code = Column(Integer, nullable=True)

    response_time_ms = Column(Float, nullable=True)

    error = Column(Text, nullable=True)

    checked_at = Column(
        DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )
