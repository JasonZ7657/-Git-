from __future__ import annotations

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.models.schemas import RootResponse
from app.routers import dashboard, health, mails, manual_actions, monitor, schedules, shipments, tasks

app = FastAPI(
    title="Export Docs Control Panel API",
    version="0.1.1",
    description="Stage 1 read-only backend API for Thai export documentation workflow data.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173"],
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(mails.router)
app.include_router(tasks.router)
app.include_router(shipments.router)
app.include_router(monitor.router)
app.include_router(schedules.router)
app.include_router(dashboard.router)
app.include_router(manual_actions.router)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    detail = exc.detail if isinstance(exc.detail, dict) else {"message": str(exc.detail)}
    code = str(detail.get("code") or exc.status_code)
    message = str(detail.get("message") or "Request failed")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": code,
                "message": message,
                "low_confidence_fields": detail.get("low_confidence_fields", []),
            }
        },
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "error": {
                "code": "validation_error",
                "message": "Request parameters did not match the API schema.",
                "low_confidence_fields": ["request_parameter_validation_failed"],
            }
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "internal_error",
                "message": "The read-only API could not complete the request.",
                "low_confidence_fields": ["unhandled_backend_error"],
            }
        },
    )


@app.get("/", response_model=RootResponse)
def root():
    return {
        "name": "Export Docs Control Panel API",
        "stage": "stage_3_2_manual_action_queue",
        "health": "/api/health",
        "write_capabilities_enabled": False,
    }
