from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import (
    ManualActionCreate,
    ManualActionDetailResponse,
    ManualActionEventsResponse,
    ManualActionListResponse,
    ManualActionMetaResponse,
    ManualActionReviewUpdate,
    ManualActionWeeklyReviewResponse,
)
from app.services.manual_action_queue import (
    create_request,
    get_request,
    list_events,
    list_requests,
    queue_meta,
    update_review_status,
    queue_source_evidence,
    weekly_review as weekly_review_list,
)

router = APIRouter(prefix="/api/manual-actions", tags=["manual_actions"])


@router.get("/meta", response_model=ManualActionMetaResponse)
def meta():
    return queue_meta()


@router.get("", response_model=ManualActionListResponse)
def manual_actions(
    approval_status: str | None = None,
    target_block: str | None = None,
    invoice_no: str | None = None,
    priority: str | None = None,
    redaction_status: str | None = None,
    source_page: str | None = None,
    is_test_record: bool | None = None,
    is_stale: bool | None = None,
    duplicate_group_key: str | None = None,
    weekly_review: bool | None = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    return list_requests(
        approval_status=approval_status,
        target_block=target_block,
        invoice_no=invoice_no,
        priority=priority,
        redaction_status=redaction_status,
        source_page=source_page,
        is_test_record=is_test_record,
        is_stale=is_stale,
        duplicate_group_key=duplicate_group_key,
        weekly_review=weekly_review,
        limit=limit,
        offset=offset,
    )


@router.get("/weekly-review", response_model=ManualActionWeeklyReviewResponse)
def manual_actions_weekly_review(
    limit: int = Query(200, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    return weekly_review_list(limit=limit, offset=offset)


@router.get("/{request_id}", response_model=ManualActionDetailResponse)
def manual_action_detail(request_id: str):
    item = get_request(request_id)
    if not item:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "manual_action_not_found",
                "message": "Manual action request was not found in the control panel queue.",
                "low_confidence_fields": ["manual_action_queue_lookup_miss"],
            },
        )
    return item


@router.get("/{request_id}/events", response_model=ManualActionEventsResponse)
def manual_action_events(request_id: str):
    events = list_events(request_id)
    if events is None:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "manual_action_not_found",
                "message": "Manual action request was not found in the control panel queue.",
                "low_confidence_fields": ["manual_action_queue_lookup_miss"],
            },
        )
    return {
        "items": events,
        "total": len(events),
        "source_evidence": queue_source_evidence(),
        "low_confidence_fields": ["manual_action_queue_is_not_execution"],
    }


@router.post("", response_model=ManualActionDetailResponse, status_code=201)
def create_manual_action(payload: ManualActionCreate):
    return create_request(payload.model_dump())


@router.patch("/{request_id}/review", response_model=ManualActionDetailResponse)
def review_manual_action(request_id: str, payload: ManualActionReviewUpdate):
    item = update_review_status(request_id, payload.model_dump())
    if not item:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "manual_action_not_found",
                "message": "Manual action request was not found in the control panel queue.",
                "low_confidence_fields": ["manual_action_queue_lookup_miss"],
            },
        )
    return item
