from __future__ import annotations

from datetime import datetime
from pathlib import Path
from typing import Any

from app.config import SETTINGS


def rel_path(path: Path) -> str:
    try:
        return str(path.resolve().relative_to(SETTINGS.project_root.resolve()))
    except ValueError:
        return str(path)


def iso_mtime(path: Path) -> str | None:
    if not path.exists():
        return None
    return datetime.fromtimestamp(path.stat().st_mtime, tz=SETTINGS.timezone).isoformat()


def source_evidence(path: Path, extra: dict[str, Any] | None = None) -> dict[str, Any]:
    evidence: dict[str, Any] = {
        "source_path": rel_path(path),
        "source_updated_at": iso_mtime(path),
    }
    if extra:
        evidence.update(extra)
    return evidence


def file_status(path: Path) -> dict[str, Any]:
    return {
        "source_path": rel_path(path),
        "exists": path.exists(),
        "source_updated_at": iso_mtime(path),
        "is_directory": path.is_dir() if path.exists() else False,
    }


def latest_file(pattern: str) -> Path | None:
    matches = sorted(SETTINGS.project_root.glob(pattern), key=lambda p: p.stat().st_mtime, reverse=True)
    return matches[0] if matches else None
