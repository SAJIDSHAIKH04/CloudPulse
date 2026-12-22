
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.incident import Incident
from app.models.monitor import MonitoringResult


def process_incident(
    db: Session,
    monitoring_result: MonitoringResult
):
    url = monitoring_result.url

    failure_detected = (
        monitoring_result.status in {"offline", "timeout"}
        or (
            monitoring_result.http_status_code is not None
            and monitoring_result.http_status_code >= 500
        )
    )

    existing_incident = (
        db.query(Incident)
        .filter(
            Incident.url == url,
            Incident.status == "open"
        )
        .order_by(Incident.started_at.desc())
        .first()
    )

    if failure_detected:

        failure_reason = (
            monitoring_result.error
            or f"HTTP error: {monitoring_result.http_status_code}"
        )

        if existing_incident:

            existing_incident.occurrence_count += 1
            existing_incident.failure_reason = failure_reason
            existing_incident.last_checked_at = (
                monitoring_result.checked_at
            )

        else:

            new_incident = Incident(
                url=url,
                status="open",
                severity="high",
                failure_reason=failure_reason,
                occurrence_count=1,
                started_at=monitoring_result.checked_at,
                last_checked_at=monitoring_result.checked_at
            )

            db.add(new_incident)

    elif monitoring_result.status == "online":

        if existing_incident is not None:

            existing_incident.last_checked_at = (
                monitoring_result.checked_at
            )

            existing_incident.status = "resolved"

            existing_incident.resolved_at = (
                datetime.now(timezone.utc).replace(tzinfo=None)
            )

    db.commit()
