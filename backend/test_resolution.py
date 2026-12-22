
from datetime import datetime

from app.database import SessionLocal
from app.models.monitor import MonitoringResult
from app.services.incidents import process_incident


db = SessionLocal()

try:
    monitoring_record = MonitoringResult(
        url="https://cloudpulse-test.invalid/",
        status="online",
        http_status_code=200,
        response_time_ms=150.0,
        error=None,
        checked_at=datetime.utcnow()
    )

    db.add(monitoring_record)
    db.flush()

    process_incident(db, monitoring_record)

    print("Successful monitoring result processed!")

finally:
    db.close()
