
from datetime import datetime, timezone

from app.database import SessionLocal

from app.models.incident import Incident
from app.models.monitor import MonitoringResult

from app.services.incidents import process_incident


db = SessionLocal()

try:

    incident = (
        db.query(Incident)
        .filter(
            Incident.id == 2,
            Incident.status == "open"
        )
        .first()
    )

    if incident is None:
        print("Open incident not found!")
    else:

        monitoring_record = MonitoringResult(
            url=incident.url,
            status="online",
            http_status_code=200,
            response_time_ms=250.0,
            error=None,
            checked_at=datetime.now(timezone.utc).replace(tzinfo=None)
        )

        db.add(monitoring_record)
        db.flush()

        process_incident(
            db,
            monitoring_record
        )

        db.refresh(incident)

        print("\nIncident recovery test completed!")
        print("Incident ID:", incident.id)
        print("URL:", incident.url)
        print("Status:", incident.status)
        print("Occurrence count:", incident.occurrence_count)
        print("Last checked at:", incident.last_checked_at)
        print("Resolved at:", incident.resolved_at)

finally:
    db.close()
