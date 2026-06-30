from __future__ import annotations

import re
from html import unescape


EMAIL_RE = re.compile(r"([A-Z0-9._%+\-]+)@([A-Z0-9.\-]+\.[A-Z]{2,})", re.IGNORECASE)
SECRET_RE = re.compile(
    r"(?i)\b(password|passwd|authorization|auth[-_ ]?code|token|secret|api[-_ ]?key)\b\s*[:=]\s*\S+"
)
INVOICE_RE = re.compile(r"\bDEMO\d{5}\b", re.IGNORECASE)


def mask_email(value: str | None) -> str:
    if not value:
        return ""

    def repl(match: re.Match[str]) -> str:
        local = match.group(1)
        domain = match.group(2)
        local_mask = f"{local[:1]}***" if local else "***"
        domain_parts = domain.split(".")
        if len(domain_parts) >= 2:
            domain_mask = f"{domain_parts[0][:1]}***.{domain_parts[-1]}"
        else:
            domain_mask = "***"
        return f"{local_mask}@{domain_mask}"

    return EMAIL_RE.sub(repl, value)


def mask_sensitive_text(value: str | None, max_chars: int | None = None) -> str:
    if not value:
        return ""
    text = unescape(str(value)).replace("\x00", "")
    text = SECRET_RE.sub(lambda m: f"{m.group(1)}: [masked]", text)
    text = mask_email(text)
    text = re.sub(r"\s+", " ", text).strip()
    if max_chars is not None and len(text) > max_chars:
        return text[: max_chars - 1].rstrip() + "..."
    return text


def extract_invoice_numbers(*values: str | None) -> list[str]:
    found: list[str] = []
    for value in values:
        if not value:
            continue
        for match in INVOICE_RE.findall(value):
            normalized = match.upper()
            if normalized not in found:
                found.append(normalized)
    return found


def classify_mail(subject: str | None, body: str | None) -> str:
    text = f"{subject or ''} {body or ''}".lower()
    if any(k in text for k in ["delay", "etd", "vessel"]):
        return "schedule"
    if any(k in text for k in ["booking", "bc:", "book truck"]):
        return "booking"
    if any(k in text for k in ["si", "vgm", "cipl", "inv", "pkl"]):
        return "document"
    if any(k in text for k in ["cancel", "cancellation"]):
        return "cancellation"
    return "general"


def mail_needs_attention(subject: str | None, body: str | None, note: str | None) -> bool:
    text = f"{subject or ''} {body or ''} {note or ''}".lower()
    attention_words = [
        "urgent",
        "delay",
        "revised",
        "request",
        "please send",
        "need",
        "etd",
        "cut off",
        "cut-off",
        "cancel",
    ]
    return any(word in text for word in attention_words)
