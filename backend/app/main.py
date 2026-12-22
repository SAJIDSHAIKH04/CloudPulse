
from datetime import datetime, timezone
from typing import Optional
import asyncio
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from fastapi import (
    FastAPI,
    Depends,
    Query,
    HTTPException
)

from sqlalchemy.orm import Session
from pydantic import HttpUrl

from app.database import get_db

from app.models.monitor import MonitoringResult
from app.models.incident import Incident

from app.schemas.monitoring import MonitoringResponse
from app.schemas.incident import IncidentResponse

from app.services.monitoring import check_website
from app.services.incidents import process_incident

from app.models.target import MonitorTarget

from app.schemas.target import (
    MonitorTargetCreate,
    MonitorTargetResponse,
    MonitorTargetUpdate
)

from app.services.targets import (
    create_target,
    get_all_targets,
    get_target_by_id,
    update_target,
    delete_target
)

from app.services.scheduler import run_monitoring_scheduler


# --------------------------------------------------
# APPLICATION LIFESPAN
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):

    stop_event = asyncio.Event()

    scheduler_task = asyncio.create_task(
        run_monitoring_scheduler(stop_event)
    )

    yield

    stop_event.set()

    await scheduler_task


app = FastAPI(
    title="CloudPulse API",
    description="Cloud Infrastructure Monitoring Platform",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# --------------------------------------------------
# HOME ENDPOINT
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to CloudPulse",
        "status": "running"
    }


# --------------------------------------------------
# HEALTH CHECK ENDPOINT
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CloudPulse API",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


# --------------------------------------------------
# WEBSITE MONITORING ENDPOINT
# --------------------------------------------------

@app.get("/monitor", response_model=MonitoringResponse)
async def monitor_website(
    url: HttpUrl,
    db: Session = Depends(get_db)
):
    result = await check_website(str(url))

    monitoring_record = MonitoringResult(
        url=result["url"],
        status=result["status"],
        http_status_code=result["http_status_code"],
        response_time_ms=result["response_time_ms"],
        error=result["error"]
    )

    db.add(monitoring_record)
    db.flush()

    process_incident(db, monitoring_record)

    db.refresh(monitoring_record)

    return monitoring_record


# --------------------------------------------------
# MONITORING HISTORY ENDPOINT
# --------------------------------------------------

@app.get(
    "/monitor/history",
    response_model=list[MonitoringResponse]
)
def get_monitoring_history(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    url: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(MonitoringResult)

    if url:
        query = query.filter(
            MonitoringResult.url == url
        )

    if status:
        query = query.filter(
            MonitoringResult.status == status.lower()
        )

    records = (
        query
        .order_by(MonitoringResult.checked_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return records


# --------------------------------------------------
# GET ALL INCIDENTS
# --------------------------------------------------

@app.get(
    "/incidents",
    response_model=list[IncidentResponse]
)
def get_incidents(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Incident)

    if status:
        query = query.filter(
            Incident.status == status.lower()
        )

    incidents = (
        query
        .order_by(Incident.started_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return incidents


# --------------------------------------------------
# CREATE MONITOR TARGET
# --------------------------------------------------

@app.post(
    "/targets",
    response_model=MonitorTargetResponse,
    status_code=201
)
def create_monitor_target(
    target_data: MonitorTargetCreate,
    db: Session = Depends(get_db)
):
    try:
        target = create_target(db, target_data)

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    if target is None:
        raise HTTPException(
            status_code=409,
            detail="This website is already registered"
        )

    return target


# --------------------------------------------------
# GET ALL MONITOR TARGETS
# --------------------------------------------------

@app.get(
    "/targets",
    response_model=list[MonitorTargetResponse]
)
def get_monitor_targets(
    db: Session = Depends(get_db)
):
    return get_all_targets(db)


# --------------------------------------------------
# GET MONITOR TARGET BY ID
# --------------------------------------------------

@app.get(
    "/targets/{target_id}",
    response_model=MonitorTargetResponse
)
def get_monitor_target(
    target_id: int,
    db: Session = Depends(get_db)
):
    target = get_target_by_id(db, target_id)

    if target is None:
        raise HTTPException(
            status_code=404,
            detail="Monitor target not found"
        )

    return target


# --------------------------------------------------
# UPDATE MONITOR TARGET
# --------------------------------------------------

@app.put(
    "/targets/{target_id}",
    response_model=MonitorTargetResponse
)
def update_monitor_target(
    target_id: int,
    target_data: MonitorTargetUpdate,
    db: Session = Depends(get_db)
):
    target = get_target_by_id(db, target_id)

    if target is None:
        raise HTTPException(
            status_code=404,
            detail="Monitor target not found"
        )

    try:
        updated_target = update_target(
            db,
            target,
            target_data
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    if updated_target is None:
        raise HTTPException(
            status_code=409,
            detail="This website URL is already registered"
        )

    return updated_target


# --------------------------------------------------
# DELETE MONITOR TARGET
# --------------------------------------------------

@app.delete("/targets/{target_id}")
def delete_monitor_target(
    target_id: int,
    db: Session = Depends(get_db)
):
    target = get_target_by_id(db, target_id)

    if target is None:
        raise HTTPException(
            status_code=404,
            detail="Monitor target not found"
        )

    delete_target(db, target)

    return {
        "message": "Monitor target deleted successfully"
    }


# --------------------------------------------------
# GET INCIDENT SUMMARY
# --------------------------------------------------

@app.get("/incidents/summary")
def get_incident_summary(
    db: Session = Depends(get_db)
):
    total_incidents = db.query(Incident).count()

    open_incidents = (
        db.query(Incident)
        .filter(Incident.status == "open")
        .count()
    )

    resolved_incidents = (
        db.query(Incident)
        .filter(Incident.status == "resolved")
        .count()
    )

    critical_incidents = (
        db.query(Incident)
        .filter(Incident.severity == "critical")
        .count()
    )

    high_severity_incidents = (
        db.query(Incident)
        .filter(Incident.severity == "high")
        .count()
    )

    return {
        "total_incidents": total_incidents,
        "open_incidents": open_incidents,
        "resolved_incidents": resolved_incidents,
        "critical_incidents": critical_incidents,
        "high_severity_incidents": high_severity_incidents
    }


# --------------------------------------------------
# GET OPEN INCIDENTS
# IMPORTANT: Keep this before /incidents/{incident_id}
# --------------------------------------------------

@app.get(
    "/incidents/open",
    response_model=list[IncidentResponse]
)
def get_open_incidents(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    incidents = (
        db.query(Incident)
        .filter(Incident.status == "open")
        .order_by(Incident.started_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return incidents


# --------------------------------------------------
# GET INDIVIDUAL INCIDENT BY ID
# --------------------------------------------------

@app.get(
    "/incidents/{incident_id}",
    response_model=IncidentResponse
)
def get_incident(
    incident_id: int,
    db: Session = Depends(get_db)
):
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id)
        .first()
    )

    if incident is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    return incident
