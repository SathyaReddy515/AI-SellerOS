# 18 — Deployment & Container Orchestration

## 1. Docker Compose Stack Architecture
The stack is orchestrated using `docker-compose.yml`:
- `frontend`: Nginx serving compiled Vite React static bundle on port `3000`.
- `backend`: Java 21 Spring Boot container on port `8080`.
- `ai-service`: Python FastAPI AI container on port `8000`.
- `postgres`: PostgreSQL 16 with `pgvector` extension on port `5432`.
- `redis`: In-memory cache on port `6379`.

## 2. Production Deployment Command
```bash
docker-compose up --build -d
```
