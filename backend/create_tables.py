
from app.database import Base, engine

from app.models.monitor import MonitoringResult
from app.models.incident import Incident
from app.models.target import MonitorTarget


try:
    Base.metadata.create_all(bind=engine)

    print("Database tables created successfully!")
    print("Created table: monitoring_results")
    print("Created table: incidents")
    print("Created table: monitor_targets")

except Exception as error:
    print("Table creation failed!")
    print("Error:", error)

finally:
    engine.dispose()
