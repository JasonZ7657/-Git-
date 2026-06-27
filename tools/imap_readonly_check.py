import argparse
import getpass
import imaplib
import os
import re
from email import message_from_bytes
from email.header import decode_header
from email.utils import parsedate_to_datetime
from pathlib import Path


DEFAULT_ACCOUNT = "jianong.zhu@dingshenggroup.com"
DEFAULT_HOST = "imap.qiye.163.com"
DEFAULT_PORT = 993
DEFAULT_MAILBOX = "INBOX"
DEFAULT_ATTACHMENT_DIR = "outputs/mail/attachments"


def load_local_env(path=".env"):
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8") as handle:
        for line in handle:
            stripped = line.strip()
            if not stripped or stripped.startswith("#") or "=" not in stripped:
                continue
            key, value = stripped.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            os.environ.setdefault(key, value)


def decode_mime(value):
    if not value:
        return ""
    parts = []
    for raw, encoding in decode_header(value):
        if isinstance(raw, bytes):
            parts.append(raw.decode(encoding or "utf-8", errors="replace"))
        else:
            parts.append(raw)
    return "".join(parts)


def safe_filename(name, fallback):
    decoded = decode_mime(name) if name else fallback
    decoded = re.sub(r'[<>:"/\\\\|?*\\x00-\\x1f]', "_", decoded).strip()
    return decoded or fallback


def text_from_message(msg):
    chunks = []
    if msg.is_multipart():
        for part in msg.walk():
            content_type = part.get_content_type()
            disposition = (part.get("Content-Disposition") or "").lower()
            if content_type == "text/plain" and "attachment" not in disposition:
                payload = part.get_payload(decode=True)
                if payload:
                    charset = part.get_content_charset() or "utf-8"
                    chunks.append(payload.decode(charset, errors="replace"))
    else:
        payload = msg.get_payload(decode=True)
        if payload:
            charset = msg.get_content_charset() or "utf-8"
            chunks.append(payload.decode(charset, errors="replace"))
    return "\n".join(chunk.strip() for chunk in chunks if chunk.strip())


def attachment_parts(msg):
    parts = []
    for part in msg.walk():
        filename = part.get_filename()
        disposition = (part.get("Content-Disposition") or "").lower()
        if filename or "attachment" in disposition:
            payload = part.get_payload(decode=True)
            parts.append(
                {
                    "filename": decode_mime(filename) if filename else "",
                    "content_type": part.get_content_type(),
                    "size": len(payload or b""),
                    "payload": payload,
                }
            )
    return parts


def print_message_summary(msg_id, msg, include_body=False, body_chars=1200, show_attachments=False):
    date_value = msg.get("Date", "")
    try:
        date_value = parsedate_to_datetime(date_value).isoformat()
    except Exception:
        pass
    print(f"ID: {msg_id.decode(errors='replace')}")
    print(f"Date: {date_value}")
    print(f"From: {decode_mime(msg.get('From'))}")
    print(f"To: {decode_mime(msg.get('To'))}")
    print(f"Subject: {decode_mime(msg.get('Subject'))}")
    if show_attachments:
        attachments = attachment_parts(msg)
        print(f"Attachments: {len(attachments)}")
        for index, attachment in enumerate(attachments, 1):
            filename = attachment["filename"] or f"attachment-{index}"
            print(f"  {index}. {filename} | {attachment['content_type']} | {attachment['size']} bytes")
    if include_body:
        body = text_from_message(msg)
        if body:
            body = body[:body_chars]
            print("Body:")
            print(body)
        else:
            print("Body: <no plain-text body found>")
    print("-" * 60)


def env_bool(name, default=True):
    value = os.environ.get(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "y", "on"}


def connect(host, port, use_ssl):
    if use_ssl:
        return imaplib.IMAP4_SSL(host, port)
    return imaplib.IMAP4(host, port)


def main():
    load_local_env()
    parser = argparse.ArgumentParser(
        description="Read-only IMAP smoke test for the Thai docs mail workflow."
    )
    parser.add_argument("--account", default=os.environ.get("THAI_DOCS_MAIL_ACCOUNT", DEFAULT_ACCOUNT))
    parser.add_argument("--host", default=os.environ.get("THAI_DOCS_IMAP_HOST", DEFAULT_HOST))
    parser.add_argument("--port", type=int, default=int(os.environ.get("THAI_DOCS_IMAP_PORT", DEFAULT_PORT)))
    parser.add_argument("--mailbox", default=os.environ.get("THAI_DOCS_IMAP_MAILBOX", DEFAULT_MAILBOX))
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--full", action="store_true", help="Read full messages and print body preview plus attachment list.")
    parser.add_argument("--body-chars", type=int, default=1200, help="Maximum body preview characters per message.")
    parser.add_argument("--attachments", action="store_true", help="Show attachment names and sizes.")
    parser.add_argument("--download-attachments", action="store_true", help="Download attachments from the selected messages.")
    parser.add_argument("--attachment-dir", default=DEFAULT_ATTACHMENT_DIR)
    parser.add_argument("--ssl", action=argparse.BooleanOptionalAction, default=env_bool("THAI_DOCS_IMAP_SSL", True))
    parser.add_argument(
        "--password-env",
        default="THAI_DOCS_IMAP_AUTH_CODE",
        help="Environment variable containing the client authorization code.",
    )
    args = parser.parse_args()

    auth_code = os.environ.get(args.password_env)
    if not auth_code:
        auth_code = getpass.getpass("Client authorization code: ")

    client = connect(args.host, args.port, args.ssl)
    try:
        client.login(args.account, auth_code)
        status, _ = client.select(args.mailbox, readonly=True)
        if status != "OK":
            raise RuntimeError(f"Could not open mailbox in read-only mode: {args.mailbox}")

        status, data = client.search(None, "ALL")
        if status != "OK" or not data or not data[0]:
            print("Connected in read-only mode. No messages found.")
            return

        ids = data[0].split()
        latest_ids = ids[-args.limit :]
        print(f"Connected in read-only mode: {args.account} / {args.mailbox}")
        print(f"Total messages: {len(ids)}")
        mode = "full message preview" if args.full else "message headers"
        print(f"Showing latest {len(latest_ids)} {mode}.")
        print()

        for msg_id in reversed(latest_ids):
            fetch_query = "(BODY.PEEK[])" if args.full or args.download_attachments else "(BODY.PEEK[HEADER.FIELDS (FROM TO DATE SUBJECT)])"
            status, fetched = client.fetch(msg_id, fetch_query)
            if status != "OK" or not fetched or not fetched[0]:
                continue
            raw_message = fetched[0][1]
            msg = message_from_bytes(raw_message)
            print_message_summary(
                msg_id,
                msg,
                include_body=args.full,
                body_chars=args.body_chars,
                show_attachments=args.full or args.attachments or args.download_attachments,
            )
            if args.download_attachments:
                output_dir = Path(args.attachment_dir) / msg_id.decode(errors="replace")
                output_dir.mkdir(parents=True, exist_ok=True)
                for index, attachment in enumerate(attachment_parts(msg), 1):
                    if not attachment["payload"]:
                        continue
                    filename = safe_filename(attachment["filename"], f"attachment-{index}")
                    path = output_dir / filename
                    path.write_bytes(attachment["payload"])
                    print(f"Saved attachment: {path}")
    finally:
        try:
            client.close()
        except Exception:
            pass
        client.logout()


if __name__ == "__main__":
    main()
