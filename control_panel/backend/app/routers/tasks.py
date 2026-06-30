from __future__ import annotations

from fastapi import APIRouter, Query

from app.models.schemas import TaskListResponse
from app.services.task_reader import list_tasks

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


@router.get("", response_model=TaskListResponse)
def tasks(
    status: str | None = None,
    invoice_no: str | None = None,
    owner_agent: str | None = None,
    priority: str | None = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    return list_tasks(
        status=status,
        invoice_no=invoice_no,
        owner_agent=owner_agent,
        priority=priority,
        limit=limit,
        offset=offset,
    )
