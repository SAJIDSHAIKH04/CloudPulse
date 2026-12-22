
from app.database import SessionLocal
from app.models.incident import Incident


db = SessionLocal()

try:
    incidents = (
        db.query(Incident)
        .order_by(Incident.id.desc())
        .limit(10)
        .all()
    )

    for incident in incidents:
        print("----------------------------")
        print("Incident ID:", incident.id)
        print("URL:", incident.url)
        print("Status:", incident.status)
        print("Severity:", incident.severity)
        print("Failure reason:", incident.failure_reason)
        print("Occurrence count:", incident.occurrence_count)
        print("Started at:", incident.started_at)
        print("Last checked at:", incident.last_checked_at)
        print("Resolved at:", incident.resolved_at)

finally:
    db.close()
