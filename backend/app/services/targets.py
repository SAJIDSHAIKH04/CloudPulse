
import hashlib

from sqlalchemy.orm import Session
from app.services.monitoring import validate_url
from app.models.target import MonitorTarget
from app.schemas.target import MonitorTargetCreate, MonitorTargetUpdate


# Generate SHA-256 hash for a URL
def generate_url_hash(url: str):
    return hashlib.sha256(
        url.encode("utf-8")
    ).hexdigest()


# Create a new monitor target
def create_target(
    db: Session,
    target_data: MonitorTargetCreate
):
    url = validate_url(str(target_data.url))
    url_hash = generate_url_hash(url)

    existing_target = (
        db.query(MonitorTarget)
        .filter(MonitorTarget.url_hash == url_hash)
        .first()
    )

    if existing_target:
        return None

    new_target = MonitorTarget(
        name=target_data.name,
        url=url,
        url_hash=url_hash,
        interval_seconds=target_data.interval_seconds
    )

    db.add(new_target)
    db.commit()
    db.refresh(new_target)

    return new_target


# Get all monitor targets
def get_all_targets(db: Session):
    return (
        db.query(MonitorTarget)
        .order_by(MonitorTarget.created_at.desc())
        .all()
    )


# Get a target by ID
def get_target_by_id(
    db: Session,
    target_id: int
):
    return (
        db.query(MonitorTarget)
        .filter(MonitorTarget.id == target_id)
        .first()
    )


# Update an existing target
def update_target(
    db: Session,
    target: MonitorTarget,
    target_data: MonitorTargetUpdate
):
    update_data = target_data.model_dump(
    exclude_unset=True,
    exclude_none=True
)

    if "url" in update_data and update_data["url"] is not None:
        new_url = validate_url(str(update_data["url"]))
        new_hash = generate_url_hash(new_url)

        existing_target = (
            db.query(MonitorTarget)
            .filter(
                MonitorTarget.url_hash == new_hash,
                MonitorTarget.id != target.id
            )
            .first()
        )

        if existing_target:
            return None

        target.url = new_url
        target.url_hash = new_hash

    for field, value in update_data.items():
        if field != "url":
            setattr(target, field, value)

    db.commit()
    db.refresh(target)

    return target


# Delete a target
def delete_target(
    db: Session,
    target: MonitorTarget
):
    db.delete(target)
    db.commit()
