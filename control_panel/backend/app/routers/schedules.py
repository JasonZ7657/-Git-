from __future__ import annotations

from fastapi import APIRouter

from app.models.schemas import ScheduleTodayResponse
from app.services.schedule_reader import read_today_schedule

router = APIRouter(prefix="/api/schedules", tags=["schedules"])


@router.get("/today", response_model=ScheduleTodayResponse)
def today():
    return read_today_schedule()
