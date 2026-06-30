from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import ShipmentDetail, ShipmentListResponse
from app.services.shipment_reader import get_shipment, list_shipments

router = APIRouter(prefix="/api/shipments", tags=["shipments"])


@router.get("", response_model=ShipmentListResponse)
def shipments(
    customer: str | None = None,
    invoice_no: str | None = None,
    q: str | None = None,
    has_low_confidence: bool | None = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    return list_shipments(
        customer=customer,
        invoice_no=invoice_no,
        q=q,
        has_low_confidence=has_low_confidence,
        limit=limit,
        offset=offset,
    )


@router.get("/{shipment}", response_model=ShipmentDetail)
def shipment_detail(shipment: str):
    item = get_shipment(shipment)
    if not item:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "shipment_not_found",
                "message": "Shipment was not found in the approved read-only sources.",
                "low_confidence_fields": ["shipment_lookup_miss"],
            },
        )
    return item
