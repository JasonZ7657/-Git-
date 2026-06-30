from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import MailListResponse, MailMessage
from app.services.mail_index_reader import get_message, list_messages

router = APIRouter(prefix="/api/mails", tags=["mails"])


@router.get("", response_model=MailListResponse)
def mails(
    invoice_no: str | None = None,
    folder: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
    has_attachments: bool | None = None,
    needs_attention: bool | None = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    return list_messages(
        invoice_no=invoice_no,
        folder=folder,
        date_from=date_from,
        date_to=date_to,
        has_attachments=has_attachments,
        needs_attention=needs_attention,
        limit=limit,
        offset=offset,
    )


@router.get("/{folder}/{uid}", response_model=MailMessage)
def mail_detail(folder: str, uid: str):
    message = get_message(folder, uid)
    if not message:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "mail_not_found",
                "message": "Mail message was not found in the local read-only index.",
                "low_confidence_fields": ["mail_index_lookup_miss"],
            },
        )
    return message
