from __future__ import annotations

from fastapi import APIRouter

from app.models.schemas import MonitorSummaryResponse
from app.services.monitor_reader import monitor_summary

router = APIRouter(prefix="/api/monitor", tags=["monitor"])


@router.get("/summary", response_model=MonitorSummaryResponse)
def summary():
    return monitor_summary()
