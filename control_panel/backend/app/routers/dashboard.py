from __future__ import annotations

from fastapi import APIRouter

from app.models.schemas import DashboardCalendarEventsResponse, DashboardMailMetricResponse
from app.services.calendar_reader import read_calendar_events
from app.services.dashboard_metrics import important_mail_metric

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/important-mail-today", response_model=DashboardMailMetricResponse)
def important_mail_today(date: str | None = None):
    return important_mail_metric(date)


@router.get("/calendar-events", response_model=DashboardCalendarEventsResponse)
def calendar_events():
    return read_calendar_events()
