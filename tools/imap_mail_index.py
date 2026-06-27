import argparse
import base64
import getpass
import html
import imaplib
import os
import quopri
import re
import sqlite3
import sys
from datetime import datetime, timedelta, timezone
from email import message_from_bytes
from email.header import decode_header
from email.utils import parsedate_to_datetime
from pathlib import Path


DEFAULT_ACCOUNT = "jianong.zhu@dingshenggroup.com"
DEFAULT_HOST = "imap.qiye.163.com"
DEFAULT_PORT = 993
DEFAULT_DB = "outputs/mail/index/mail_index.sqlite3"
DEFAULT_PREVIEW_FOLDERS = ["LCC", "INBOX", "&XfJT0ZAB-"]
DEFAULT_NEW_MAIL_REPORT = "outputs/mail/index/latest_new_mail_report.md"
DEFAULT_QUIET_START_UTC = "16:00"
DEFAULT_QUIET_END_UTC = "00:30"

FOLDER_ALIASES = {
    "inbox": "INBOX",
    "lcc": "LCC",
    "sent": "&XfJT0ZAB-",
    "sentbox": "&XfJT0ZAB-",
    "发件箱": "&XfJT0ZAB-",
}


def load_local_env(path=".env"):
    env_path = Path(path)
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key, value = stripped.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def decode_mime(value):
    if not value:
        return ""
    pieces = []
    for raw, encoding in decode_header(value):
        if isinstance(raw, bytes):
            pieces.append(raw.decode(encoding or "utf-8", errors="replace"))
        else:
            pieces.append(raw)
    return "".join(pieces)


def normalize_folder(name):
    return FOLDER_ALIASES.get(name.strip().lower(), name.strip())


def display_folder(name):
    if name == "&XfJT0ZAB-":
        return "Sent"
    return name


def unique_folders(folders):
    seen = set()
    output = []
    for folder in folders:
        normalized = normalize_folder(folder)
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        output.append(normalized)
    return output


def mailbox_from_list_line(line):
    text = line.decode(errors="replace") if isinstance(line, bytes) else str(line)
    if "\\Noselect" in text:
        return ""
    quoted = re.search(r' "((?:\\.|[^"])*)"$', text)
    if quoted:
        return quoted.group(1).replace('\\"', '"')
    parts = text.rsplit(" ", 1)
    return parts[-1].strip('"') if parts else ""


def list_selectable_folders(client):
    status, data = client.list()
    if status != "OK" or not data:
        return []
    return unique_folders(mailbox_from_list_line(item) for item in data)


def parse_hhmm(value):
    match = re.fullmatch(r"(\d{1,2}):(\d{2})", value.strip())
    if not match:
        raise argparse.ArgumentTypeError("Expected HH:MM, for example 16:00")
    hour = int(match.group(1))
    minute = int(match.group(2))
    if hour > 23 or minute > 59:
        raise argparse.ArgumentTypeError("Expected HH:MM in 24-hour UTC time")
    return hour * 60 + minute


def format_minutes(minutes):
    minutes = minutes % (24 * 60)
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def is_in_quiet_window_utc(now_utc, start_minutes, end_minutes):
    current = now_utc.hour * 60 + now_utc.minute
    if start_minutes == end_minutes:
        return True
    if start_minutes < end_minutes:
        return start_minutes <= current < end_minutes
    return current >= start_minutes or current < end_minutes


def safe_filename(name, fallback):
    decoded = decode_mime(name) if name else fallback
    decoded = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", decoded).strip()
    return decoded or fallback


def parsed_date(raw_date):
    if not raw_date:
        return "", 0
    try:
        dt = parsedate_to_datetime(raw_date)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.isoformat(), int(dt.timestamp())
    except Exception:
        return raw_date, 0


def connect(args):
    auth_code = os.environ.get(args.password_env)
    if not auth_code:
        auth_code = getpass.getpass("Client authorization code: ")
    client = imaplib.IMAP4_SSL(args.host, args.port) if args.ssl else imaplib.IMAP4(args.host, args.port)
    client.login(args.account, auth_code)
    return client


def open_db(path):
    db_path = Path(path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS messages (
            folder TEXT NOT NULL,
            uid TEXT NOT NULL,
            date_raw TEXT,
            date_iso TEXT,
            date_ts INTEGER,
            from_addr TEXT,
            to_addr TEXT,
            cc_addr TEXT,
            subject TEXT,
            message_id TEXT,
            in_reply_to TEXT,
            refs TEXT,
            search_text TEXT,
            indexed_at TEXT NOT NULL,
            PRIMARY KEY (folder, uid)
        )
        """
    )
    conn.execute("CREATE INDEX IF NOT EXISTS idx_messages_date ON messages(date_ts DESC)")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_messages_subject ON messages(subject)")
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS folder_state (
            folder TEXT PRIMARY KEY,
            uidvalidity TEXT,
            last_uid INTEGER,
            updated_at TEXT NOT NULL
        )
        """
    )
    existing_columns = {
        row[1] for row in conn.execute("PRAGMA table_info(messages)").fetchall()
    }
    for column, column_type in {
        "body_preview": "TEXT",
        "attachments_summary": "TEXT",
        "content_note": "TEXT",
    }.items():
        if column not in existing_columns:
            conn.execute(f"ALTER TABLE messages ADD COLUMN {column} {column_type}")
    conn.commit()
    return conn


def get_uidvalidity(client):
    try:
        _, values = client.response("UIDVALIDITY")
    except Exception:
        return ""
    if not values:
        return ""
    value = values[-1]
    if isinstance(value, bytes):
        return value.decode(errors="replace")
    return str(value)


def max_indexed_uid(conn, folder):
    row = conn.execute(
        "SELECT MAX(CAST(uid AS INTEGER)) FROM messages WHERE folder = ?",
        (folder,),
    ).fetchone()
    return int(row[0] or 0)


def folder_state(conn, folder):
    row = conn.execute(
        "SELECT uidvalidity, last_uid FROM folder_state WHERE folder = ?",
        (folder,),
    ).fetchone()
    if not row:
        return "", 0
    return row[0] or "", int(row[1] or 0)


def update_folder_state(conn, folder, uidvalidity, indexed_at):
    conn.execute(
        """
        INSERT INTO folder_state (folder, uidvalidity, last_uid, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(folder) DO UPDATE SET
            uidvalidity=excluded.uidvalidity,
            last_uid=excluded.last_uid,
            updated_at=excluded.updated_at
        """,
        (folder, uidvalidity, max_indexed_uid(conn, folder), indexed_at),
    )
    conn.commit()


def fetch_header_message(client, uid):
    query = (
        "BODY.PEEK[HEADER.FIELDS "
        "(DATE FROM TO CC SUBJECT MESSAGE-ID IN-REPLY-TO REFERENCES)]"
    )
    status, data = client.uid("fetch", uid, f"({query})")
    if status != "OK" or not data:
        return None
    for item in data:
        if isinstance(item, tuple) and item[1]:
            return message_from_bytes(item[1])
    return None


def fetch_full_message(client, uid):
    status, data = client.uid("fetch", uid, "(BODY.PEEK[])")
    if status != "OK" or not data:
        return None
    for item in data:
        if isinstance(item, tuple) and item[1]:
            return message_from_bytes(item[1])
    return None


def fetch_body_preview_bytes(client, uid, byte_limit):
    status, data = client.uid("fetch", uid, f"(BODY.PEEK[TEXT]<0.{byte_limit}>)")
    if status != "OK" or not data:
        return b""
    chunks = []
    for item in data:
        if isinstance(item, tuple) and item[1]:
            chunks.append(item[1])
    return b"\n".join(chunks)


def text_from_message(msg):
    plain_chunks = []
    html_chunks = []
    parts = msg.walk() if msg.is_multipart() else [msg]
    for part in parts:
        disposition = (part.get("Content-Disposition") or "").lower()
        if "attachment" in disposition:
            continue
        payload = part.get_payload(decode=True)
        if not payload:
            continue
        charset = part.get_content_charset() or "utf-8"
        text = payload.decode(charset, errors="replace").strip()
        if not text:
            continue
        content_type = part.get_content_type()
        if content_type == "text/plain":
            plain_chunks.append(text)
        elif content_type == "text/html":
            text = re.sub(r"(?is)<(script|style).*?>.*?</\\1>", " ", text)
            text = re.sub(r"(?s)<br\\s*/?>", "\n", text)
            text = re.sub(r"(?s)</p\\s*>", "\n", text)
            text = re.sub(r"(?s)<.*?>", " ", text)
            html_chunks.append(html.unescape(text))
    chunks = plain_chunks or html_chunks
    return re.sub(r"\n{3,}", "\n\n", "\n".join(chunks)).strip()


def text_from_preview_bytes(payload):
    if not payload:
        return ""
    raw_text = payload.decode("utf-8", errors="replace")
    decoded_base64 = decode_base64_blocks(raw_text)
    if decoded_base64:
        text = decoded_base64
    else:
        decoded_bytes = quopri.decodestring(payload)
        text = decoded_bytes.decode("utf-8", errors="replace")
        if "\ufffd" in text:
            text = decoded_bytes.decode("latin-1", errors="replace")
    text = html.unescape(text)
    text = re.sub(r"(?is)<(script|style).*?>.*?</\\1>", " ", text)
    text = re.sub(r"(?s)<br\\s*/?>", "\n", text)
    text = re.sub(r"(?s)</p\\s*>", "\n", text)
    text = re.sub(r"(?s)<.*?>", " ", text)
    cleaned_lines = []
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        lower = stripped.lower()
        if lower.startswith(("content-type:", "content-transfer-encoding:", "content-disposition:", "mime-version:")):
            continue
        if stripped.startswith("--"):
            continue
        cleaned_lines.append(stripped)
    return "\n".join(cleaned_lines)


def decode_base64_blocks(text):
    decoded_chunks = []
    current = []

    def try_decode_blob(blob):
        if len(blob) < 24:
            return None
        if len(blob) % 4 == 1:
            blob = blob[:-1]
        padding = "=" * (-len(blob) % 4)
        try:
            decoded = base64.b64decode(blob + padding, validate=False)
        except Exception:
            return None
        for encoding in ("utf-8", "latin-1"):
            candidate = decoded.decode(encoding, errors="replace")
            if readability_score(candidate) >= 0.45:
                return candidate
        return None

    def flush():
        if not current:
            return
        blob = "".join(current)
        current.clear()
        candidate = try_decode_blob(blob)
        if candidate:
            decoded_chunks.append(candidate)

    for line in text.splitlines():
        stripped = line.strip()
        if re.fullmatch(r"[A-Za-z0-9+/=]{20,}", stripped):
            current.append(stripped)
        else:
            flush()
    flush()

    for match in re.finditer(r"(?:[A-Za-z0-9+/]{24,}={0,2}\s+){1,}[A-Za-z0-9+/]{20,}={0,2}", text):
        blob = re.sub(r"\s+", "", match.group(0))
        candidate = try_decode_blob(blob)
        if candidate and candidate not in decoded_chunks:
            decoded_chunks.append(candidate)
    return "\n".join(decoded_chunks)


def readability_score(text):
    if not text:
        return 0
    sample = text[:1000]
    useful = sum(1 for char in sample if char.isalnum() or char.isspace() or char in ".,;:/@#&()[]'\"-_")
    return useful / max(len(sample), 1)


def attachment_parts(msg):
    attachments = []
    for part in msg.walk():
        filename = part.get_filename()
        disposition = (part.get("Content-Disposition") or "").lower()
        if filename or "attachment" in disposition:
            payload = part.get_payload(decode=True) or b""
            attachments.append(
                {
                    "filename": decode_mime(filename) if filename else "",
                    "content_type": part.get_content_type(),
                    "size": len(payload),
                    "payload": payload,
                }
            )
    return attachments


def compact_text(value, limit=320):
    if not value:
        return ""
    compacted = re.sub(r"\s+", " ", value).strip()
    if len(compacted) <= limit:
        return compacted
    return compacted[: limit - 3].rstrip() + "..."


def make_content_note(body_preview, attachments):
    body = compact_text(body_preview, 260)
    attachment_names = [item["filename"] for item in attachments if item["filename"]]
    attachment_note = ""
    if attachment_names:
        shown = "; ".join(attachment_names[:5])
        if len(attachment_names) > 5:
            shown += f"; +{len(attachment_names) - 5} more"
        attachment_note = f"Attachments: {shown}"
    if body and attachment_note:
        return f"Body preview: {body} | {attachment_note}"
    if body:
        return f"Body preview: {body}"
    if attachment_note:
        return attachment_note
    return ""


def looks_important(row):
    text = " ".join(
        [
            row.get("subject", ""),
            row.get("body_preview", ""),
            row.get("from_addr", ""),
        ]
    ).lower()
    patterns = [
        "booking",
        "cancel",
        "cancellation",
        "charge",
        "fee",
        "etd",
        "delay",
        "vessel",
        "voyage",
        "cut off",
        "cut-off",
        "closing",
        "truck",
        "container",
        "seal",
        "loading",
        "b/l",
        "bl",
        "draft",
        "export declaration",
        "customs declaration",
        "goods control",
        "si",
        "s/i",
        "vgm",
        "cipl",
        "isf",
        "invoice",
        "packing",
        "short",
        "swap",
    ]
    hits = [item for item in patterns if item in text]
    if hits:
        return "yes", ", ".join(hits[:4])
    return "review", "new mail in key mailbox"


def write_new_mail_report(path, rows, preview_folders):
    report_path = Path(path)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    now = datetime.now(timezone.utc).isoformat()
    lines = [
        "# New Key-Mailbox Mail Report",
        "",
        f"Generated UTC: {now}",
        "",
        "Scope: newly indexed messages in LCC, INBOX, and Sent only.",
        "",
    ]
    if not rows:
        lines.extend(["No newly indexed messages in key mailboxes.", ""])
    else:
        lines.extend(["## New Messages", ""])
        for index, row in enumerate(rows, 1):
            important, reason = looks_important(row)
            lines.extend(
                [
                    f"### {index}. {row['subject'] or '(no subject)'}",
                    "",
                    f"- Mailbox/UID: {display_folder(row['folder'])} / {row['uid']}",
                    f"- Date: {row['date_iso'] or row['date_raw']}",
                    f"- From: {row['from_addr']}",
                    f"- To: {row['to_addr']}",
                    f"- Content note: {row['content_note'] or '(header only, open message if needed)'}",
                    f"- Needs user attention: {important}",
                    f"- Reason: {reason}",
                    "",
                ]
            )
    report_path.write_text("\n".join(lines), encoding="utf-8")


def print_new_mail_report(rows):
    if not rows:
        print("NEW_KEY_MAIL: none")
        return
    print("NEW_KEY_MAIL:")
    for index, row in enumerate(rows, 1):
        important, reason = looks_important(row)
        print(f"{index}. [{display_folder(row['folder'])} UID {row['uid']}] {row['date_iso'] or row['date_raw']}")
        print(f"   From: {row['from_addr']}")
        print(f"   Subject: {row['subject']}")
        print(f"   Note: {row['content_note'] or '(header only, open message if needed)'}")
        print(f"   Needs user attention: {important} ({reason})")


def folders_from_args(value):
    if not value:
        return None
    if len(value) == 1 and "," in value[0]:
        value = [item.strip() for item in value[0].split(",") if item.strip()]
    return unique_folders(value)


def command_sync(args):
    if args.respect_quiet_hours:
        now_utc = datetime.now(timezone.utc)
        quiet_start = parse_hhmm(args.quiet_start_utc)
        quiet_end = parse_hhmm(args.quiet_end_utc)
        if is_in_quiet_window_utc(now_utc, quiet_start, quiet_end):
            print(
                "Skipped automatic mail scan during quiet hours "
                f"UTC {format_minutes(quiet_start)}-{format_minutes(quiet_end)}. "
                f"Current UTC: {now_utc.strftime('%H:%M')}."
            )
            return

    conn = open_db(args.db)
    since_date = datetime.now() - timedelta(days=args.days)
    since_imap = since_date.strftime("%d-%b-%Y")
    indexed_at = datetime.now(timezone.utc).isoformat()
    total_seen = 0
    total_saved = 0
    client = connect(args)
    try:
        requested_folders = folders_from_args(args.folders)
        folders = requested_folders or list_selectable_folders(client)
        preview_folders = set(folders_from_args(args.preview_folders) or DEFAULT_PREVIEW_FOLDERS)
        new_key_rows = []
        if not folders:
            raise RuntimeError("No selectable mailboxes found.")
        for folder in folders:
            status, _ = client.select(folder, readonly=True)
            if status != "OK":
                print(f"SKIP {display_folder(folder)}: cannot open mailbox")
                continue
            uidvalidity = get_uidvalidity(client)
            saved_uidvalidity, saved_last_uid = folder_state(conn, folder)
            if saved_uidvalidity and uidvalidity and saved_uidvalidity != uidvalidity:
                conn.execute("DELETE FROM messages WHERE folder = ?", (folder,))
                conn.execute("DELETE FROM folder_state WHERE folder = ?", (folder,))
                conn.commit()
                saved_last_uid = 0
                print(f"{display_folder(folder)}: UIDVALIDITY changed, rebuilding folder index")

            if args.full_rescan or saved_last_uid <= 0:
                status, data = client.uid("search", None, "SINCE", since_imap)
                search_note = f"since {since_imap}"
            else:
                status, data = client.uid("search", None, "UID", f"{saved_last_uid + 1}:*")
                search_note = f"UID > {saved_last_uid}"
            if status != "OK" or not data or not data[0]:
                update_folder_state(conn, folder, uidvalidity, indexed_at)
                print(f"{display_folder(folder)}: no new messages ({search_note})")
                continue
            uids = sorted(data[0].split(), key=lambda item: int(item), reverse=True)
            if args.limit_per_folder and len(uids) > args.limit_per_folder:
                uids = uids[: args.limit_per_folder]
            saved = 0
            use_preview = args.with_preview and folder in preview_folders
            for uid in uids:
                total_seen += 1
                uid_text = uid.decode(errors="replace")
                existed_before = (
                    conn.execute(
                        "SELECT 1 FROM messages WHERE folder = ? AND uid = ?",
                        (folder, uid_text),
                    ).fetchone()
                    is not None
                )
                msg = fetch_header_message(client, uid)
                if not msg:
                    continue
                body_preview = ""
                attachments_summary = ""
                content_note = ""
                if use_preview:
                    preview_bytes = fetch_body_preview_bytes(client, uid, args.preview_bytes)
                    body_preview = compact_text(text_from_preview_bytes(preview_bytes), args.preview_chars)
                    content_note = make_content_note(body_preview, [])
                date_raw = decode_mime(msg.get("Date"))
                date_iso, date_ts = parsed_date(date_raw)
                row = {
                    "folder": folder,
                    "uid": uid_text,
                    "date_raw": date_raw,
                    "date_iso": date_iso,
                    "date_ts": date_ts,
                    "from_addr": decode_mime(msg.get("From")),
                    "to_addr": decode_mime(msg.get("To")),
                    "cc_addr": decode_mime(msg.get("Cc")),
                    "subject": decode_mime(msg.get("Subject")),
                    "message_id": decode_mime(msg.get("Message-ID")),
                    "in_reply_to": decode_mime(msg.get("In-Reply-To")),
                    "refs": decode_mime(msg.get("References")),
                    "body_preview": body_preview,
                    "attachments_summary": attachments_summary,
                    "content_note": content_note,
                }
                row["search_text"] = " ".join(
                    [
                        row["folder"],
                        row["from_addr"],
                        row["to_addr"],
                        row["cc_addr"],
                        row["subject"],
                        row["message_id"],
                        row["in_reply_to"],
                        row["refs"],
                        row["body_preview"],
                        row["attachments_summary"],
                    ]
                ).lower()
                conn.execute(
                    """
                    INSERT INTO messages (
                        folder, uid, date_raw, date_iso, date_ts, from_addr, to_addr,
                        cc_addr, subject, message_id, in_reply_to, refs, search_text,
                        indexed_at, body_preview, attachments_summary, content_note
                    )
                    VALUES (
                        :folder, :uid, :date_raw, :date_iso, :date_ts, :from_addr,
                        :to_addr, :cc_addr, :subject, :message_id, :in_reply_to,
                        :refs, :search_text, :indexed_at, :body_preview,
                        :attachments_summary, :content_note
                    )
                    ON CONFLICT(folder, uid) DO UPDATE SET
                        date_raw=excluded.date_raw,
                        date_iso=excluded.date_iso,
                        date_ts=excluded.date_ts,
                        from_addr=excluded.from_addr,
                        to_addr=excluded.to_addr,
                        cc_addr=excluded.cc_addr,
                        subject=excluded.subject,
                        message_id=excluded.message_id,
                        in_reply_to=excluded.in_reply_to,
                        refs=excluded.refs,
                        search_text=excluded.search_text,
                        indexed_at=excluded.indexed_at,
                        body_preview=CASE
                            WHEN excluded.body_preview != '' THEN excluded.body_preview
                            ELSE messages.body_preview
                        END,
                        attachments_summary=CASE
                            WHEN excluded.attachments_summary != '' THEN excluded.attachments_summary
                            ELSE messages.attachments_summary
                        END,
                        content_note=CASE
                            WHEN excluded.content_note != '' THEN excluded.content_note
                            ELSE messages.content_note
                        END
                    """,
                    {**row, "indexed_at": indexed_at},
                )
                if (
                    args.report_new
                    and not args.full_rescan
                    and not existed_before
                    and folder in preview_folders
                ):
                    new_key_rows.append(row)
                saved += 1
                total_saved += 1
            conn.commit()
            update_folder_state(conn, folder, uidvalidity, indexed_at)
            mode = "headers+preview" if use_preview else "headers"
            print(f"{display_folder(folder)}: indexed {saved} {mode} ({search_note})")
    finally:
        try:
            client.close()
        except Exception:
            pass
        client.logout()
        conn.close()
    if args.report_new:
        write_new_mail_report(args.report_file, new_key_rows, preview_folders)
        print_new_mail_report(new_key_rows)
    print(f"Done. Seen {total_seen}, indexed {total_saved}. DB: {args.db}")


def command_search(args):
    conn = open_db(args.db)
    keywords = [item.lower() for item in args.keywords if item.strip()]
    if not keywords:
        raise SystemExit("Provide at least one keyword.")
    clauses = []
    params = []
    joiner = " OR " if args.any else " AND "
    for keyword in keywords:
        clauses.append("search_text LIKE ?")
        params.append(f"%{keyword}%")
    folder_filter = ""
    if args.folder:
        folder_filter = " AND folder = ?"
        params.append(normalize_folder(args.folder))
    sql = (
        "SELECT folder, uid, date_iso, from_addr, to_addr, subject, content_note "
        "FROM messages WHERE ("
        + joiner.join(clauses)
        + ")"
        + folder_filter
        + " ORDER BY date_ts DESC LIMIT ?"
    )
    params.append(args.limit)
    rows = conn.execute(sql, params).fetchall()
    conn.close()
    if not rows:
        print("No local index matches. Run sync first or broaden keywords.")
        return
    for folder, uid, date_iso, from_addr, to_addr, subject, content_note in rows:
        print(f"[{display_folder(folder)} UID {uid}] {date_iso}")
        print(f"From: {from_addr}")
        print(f"To: {to_addr}")
        print(f"Subject: {subject}")
        if content_note:
            print(f"Note: {content_note}")
        print("-" * 80)


def command_show(args):
    folder = normalize_folder(args.folder)
    client = connect(args)
    try:
        status, _ = client.select(folder, readonly=True)
        if status != "OK":
            raise SystemExit(f"Cannot open mailbox: {folder}")
        msg = fetch_full_message(client, args.uid.encode())
        if not msg:
            raise SystemExit(f"Cannot fetch UID {args.uid} from {folder}")
        date_iso, _ = parsed_date(msg.get("Date", ""))
        print(f"Folder: {display_folder(folder)}")
        print(f"UID: {args.uid}")
        print(f"Date: {date_iso}")
        print(f"From: {decode_mime(msg.get('From'))}")
        print(f"To: {decode_mime(msg.get('To'))}")
        print(f"Subject: {decode_mime(msg.get('Subject'))}")
        attachments = attachment_parts(msg)
        print(f"Attachments: {len(attachments)}")
        for idx, attachment in enumerate(attachments, 1):
            print(
                f"  {idx}. {attachment['filename'] or 'attachment-' + str(idx)}"
                f" | {attachment['content_type']} | {attachment['size']} bytes"
            )
        body = text_from_message(msg)
        if body:
            print("Body:")
            print(body[: args.body_chars])
        else:
            print("Body: <no text body found>")
        if args.download_attachments:
            output_dir = Path(args.attachment_dir)
            output_dir.mkdir(parents=True, exist_ok=True)
            for idx, attachment in enumerate(attachments, 1):
                if not attachment["payload"]:
                    continue
                path = output_dir / safe_filename(attachment["filename"], f"attachment-{idx}")
                path.write_bytes(attachment["payload"])
                print(f"Saved attachment: {path}")
    finally:
        try:
            client.close()
        except Exception:
            pass
        client.logout()


def command_folders(args):
    client = connect(args)
    try:
        status, data = client.list()
        if status != "OK":
            raise SystemExit("Cannot list mailboxes.")
        for item in data:
            print(item.decode(errors="replace"))
    finally:
        client.logout()


def add_connection_args(parser):
    parser.add_argument("--account", default=os.environ.get("THAI_DOCS_MAIL_ACCOUNT", DEFAULT_ACCOUNT))
    parser.add_argument("--host", default=os.environ.get("THAI_DOCS_IMAP_HOST", DEFAULT_HOST))
    parser.add_argument("--port", type=int, default=int(os.environ.get("THAI_DOCS_IMAP_PORT", DEFAULT_PORT)))
    parser.add_argument("--ssl", action=argparse.BooleanOptionalAction, default=True)
    parser.add_argument("--password-env", default="THAI_DOCS_IMAP_AUTH_CODE")


def main(argv=None):
    load_local_env()
    parser = argparse.ArgumentParser(description="Read-only local IMAP header index for Thai docs mail.")
    parser.add_argument("--db", default=DEFAULT_DB)
    subparsers = parser.add_subparsers(dest="command", required=True)

    sync_parser = subparsers.add_parser("sync", help="Read recent headers into the local SQLite index.")
    add_connection_args(sync_parser)
    sync_parser.add_argument("--days", type=int, default=14)
    sync_parser.add_argument("--limit-per-folder", type=int, default=500)
    sync_parser.add_argument(
        "--folders",
        nargs="*",
        default=None,
        help="Mailbox names or aliases. Omit to scan all selectable mailboxes.",
    )
    sync_parser.add_argument(
        "--full-rescan",
        action="store_true",
        help="Ignore the folder stop point and rescan messages since --days.",
    )
    sync_parser.add_argument(
        "--respect-quiet-hours",
        action="store_true",
        help="Skip automatic scanning during the configured UTC quiet-hours window.",
    )
    sync_parser.add_argument("--quiet-start-utc", default=DEFAULT_QUIET_START_UTC)
    sync_parser.add_argument("--quiet-end-utc", default=DEFAULT_QUIET_END_UTC)
    sync_parser.add_argument(
        "--with-preview",
        action="store_true",
        help="Fetch a small message body preview for faster later triage.",
    )
    sync_parser.add_argument(
        "--report-new",
        action="store_true",
        help="Print and write a report for newly indexed messages in key preview folders.",
    )
    sync_parser.add_argument("--report-file", default=DEFAULT_NEW_MAIL_REPORT)
    sync_parser.add_argument(
        "--preview-folders",
        nargs="*",
        default=DEFAULT_PREVIEW_FOLDERS,
        help="Mailboxes allowed to store short content notes when --with-preview is used.",
    )
    sync_parser.add_argument("--preview-chars", type=int, default=500)
    sync_parser.add_argument("--preview-bytes", type=int, default=12000)
    sync_parser.set_defaults(func=command_sync)

    search_parser = subparsers.add_parser("search", help="Search the local header index.")
    search_parser.add_argument("keywords", nargs="+")
    search_parser.add_argument("--any", action="store_true", help="Match any keyword instead of all keywords.")
    search_parser.add_argument("--folder", default="")
    search_parser.add_argument("--limit", type=int, default=30)
    search_parser.set_defaults(func=command_search)

    show_parser = subparsers.add_parser("show", help="Fetch one matched message by folder and UID.")
    add_connection_args(show_parser)
    show_parser.add_argument("--folder", required=True)
    show_parser.add_argument("--uid", required=True)
    show_parser.add_argument("--body-chars", type=int, default=1600)
    show_parser.add_argument("--download-attachments", action="store_true")
    show_parser.add_argument("--attachment-dir", default="outputs/mail/attachments/index_selected")
    show_parser.set_defaults(func=command_show)

    folders_parser = subparsers.add_parser("folders", help="List IMAP mailbox names.")
    add_connection_args(folders_parser)
    folders_parser.set_defaults(func=command_folders)

    args = parser.parse_args(argv)
    args.func(args)


if __name__ == "__main__":
    main(sys.argv[1:])
