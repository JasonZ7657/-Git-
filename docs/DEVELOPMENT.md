# Development Guide

## Backend

```powershell
cd control_panel/backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8787
```

## Frontend

```powershell
cd control_panel/frontend
pnpm install
pnpm dev --host 127.0.0.1 --port 5173
```

## Data

Use `examples/` only. Do not use production files in tests or screenshots.
