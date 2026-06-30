# Deployment Guide

This public repository is intended for local demo deployment first.

## Recommended Demo Deployment

- Backend on `127.0.0.1:8787`
- Frontend on `127.0.0.1:5173`
- Mock/demo data from `examples/`

## Production Considerations

Before any real deployment:

- add authentication
- add HTTPS
- configure secrets outside the repository
- separate production data from code
- add backups and audit logging
- review every write action
