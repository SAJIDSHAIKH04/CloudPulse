
import asyncio
import logging

from datetime import datetime, timezone

from sqlalchemy import func

from app.database import SessionLocal

from app.models.target import MonitorTarget
from app.models.monitor import MonitoringResult

from app.services.monitoring import check_website
from app.services.incidents import process_incident
logging.basicConfig(level=logging.INFO)

logger = logging.getLogger(__name__)

POLL_INTERVAL_SECONDS = 5


# Find targets that are due for monitoring
def get_due_targets():

    now = datetime.now(timezone.utc).replace(tzinfo=None)

    with SessionLocal() as db:

        targets = (
            db.query(MonitorTarget)
            .filter(MonitorTarget.is_active.is_(True))
            .all()
        )

        latest_checks = dict(
            db.query(
                MonitoringResult.url,
                func.max(MonitoringResult.checked_at)
            )
            .group_by(MonitoringResult.url)
            .all()
        )

        due_targets = []

        for target in targets:

            last_checked = latest_checks.get(target.url)

            if last_checked is None:
                due_targets.append(
                    (target.id, target.url, target.interval_seconds)
                )

                continue

            elapsed_seconds = (
                now - last_checked
            ).total_seconds()

            if elapsed_seconds >= target.interval_seconds:

                due_targets.append(
                    (target.id, target.url, target.interval_seconds)
                )

        return due_targets


# Check and save one monitoring result
async def monitor_target(target_id: int, url: str):

    result = await check_website(url)

    with SessionLocal() as db:

        target = (
            db.query(MonitorTarget)
            .filter(
                MonitorTarget.id == target_id,
                MonitorTarget.is_active.is_(True)
            )
            .first()
        )

        if target is None or target.url != url:
            return

        monitoring_record = MonitoringResult(
            url=url,
            status=result["status"],
            http_status_code=result["http_status_code"],
            response_time_ms=result["response_time_ms"],
            error=result["error"]
        )

        try:

            db.add(monitoring_record)

            db.flush()

            process_incident(
                db,
                monitoring_record
            )

            logger.info(
                "Monitored %s | Status: %s | Response: %s ms",
                url,
                result["status"],
                result["response_time_ms"]
            )

        except Exception:

            db.rollback()

            logger.exception(
                "Failed to save monitoring result for %s",
                url
            )


# Main background monitoring loop
async def run_monitoring_scheduler(stop_event: asyncio.Event):

    logger.info("CloudPulse monitoring scheduler started")

    while not stop_event.is_set():

        try:

            due_targets = get_due_targets()

            for target_id, url, interval in due_targets:

                if stop_event.is_set():
                    break

                try:

                    await monitor_target(
                        target_id,
                        url
                    )

                except Exception:

                    logger.exception(
                        "Monitoring failed for %s",
                        url
                    )

        except Exception:

            logger.exception(
                "Scheduler encountered an error"
            )

        try:

            await asyncio.wait_for(
                stop_event.wait(),
                timeout=POLL_INTERVAL_SECONDS
            )

        except asyncio.TimeoutError:
            pass

    logger.info("CloudPulse monitoring scheduler stopped")
