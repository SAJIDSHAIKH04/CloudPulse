
from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, Text, DateTime

from app.database import Base


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    url = Column(
        String(2048),
        nullable=False,
        index=True
    )

    status = Column(
        String(20),
        nullable=False,
        default="open"
    )

    severity = Column(
        String(20),
        nullable=False,
        default="high"
    )

    failure_reason = Column(
        Text,
        nullable=True
    )

    occurrence_count = Column(
        Integer,
        nullable=False,
        default=1
    )

    started_at = Column(
        DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )

    last_checked_at = Column(
        DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )

    resolved_at = Column(
        DateTime,
        nullable=True
    )
