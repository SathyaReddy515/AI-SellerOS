# Implementation Plan — AI SellerOS

## Overview
This implementation plan outlines the step-by-step transformation of the existing AI SellerOS frontend and skeleton backend into a **fully functional end-to-end AI platform**.

---

## Phased Execution Roadmap

### Phase 0: Repository Audit & Current State Analysis [COMPLETED]
- Inspected frontend architecture, pages, components, data models, and backend skeleton.
- Created `docs/current-state-analysis.md`.

### Phase 1: Backend Foundation & Multi-Tenant Security
- Implement Spring Boot entities: `Organization`, `User`, `Role`, `Catalog`, `Product`, `ReviewTask`, `KnowledgeDocument`.
- Implement Spring Security + JWT authentication (`/api/v1/auth/login`, `/register`).
- Enforce organization multi-tenancy & RBAC authorization filters (OWNER, ADMIN, EDITOR, REVIEWER, VIEWER).

### Phase 2: Frontend API Client Layer & Real Service Integration
- Create frontend API client in `frontend/src/services/`: `apiClient.ts`, `authService.ts`, `catalogService.ts`, `productService.ts`, `reviewService.ts`, `knowledgeService.ts`, `marketplaceService.ts`, `analyticsService.ts`.
- Connect existing React pages (`DashboardPage`, `CatalogsPage`, `ProductsPage`) to backend REST endpoints (`GET /api/v1/analytics/dashboard`, `GET /api/v1/catalogs`, `GET /api/v1/products`).

### Phase 3: File Processing & MinIO Object Storage
- Implement `ObjectStorageService` (MinIO / S3 abstraction).
- Implement file upload API (`POST /api/v1/catalogs/{id}/upload`) returning asynchronous `jobId` & status.
- Implement CSV, XLSX, PDF, and DOCX document parsers.

### Phase 4: Kafka Asynchronous Event Pipeline
- Configure Kafka topics (`product.file.uploaded.v1`, `document.processing.completed.v1`, `product.extracted.v1`, `product.validation.completed.v1`, `product.review.required.v1`).
- Implement idempotent Kafka event consumers with unique idempotency keys.

### Phase 5: Python FastAPI AI Engine Integration
- Enhance FastAPI AI Service (`ai-service/app/`) with Pydantic structured extraction schemas, classification, and confidence scoring.
- Connect Spring Boot backend to FastAPI AI engine via HTTP/REST.

### Phase 6: Dual RAG Knowledge Base (PostgreSQL + pgvector)
- Implement document chunking, embedding generation, and `pgvector` HNSW vector indexes.
- Implement metadata filtering (tenant, category, marketplace) before semantic ranking.
- Connect existing `KnowledgePage` UI to real RAG search API with source citations.

### Phase 7: AI Listing Enrichment & Grounded Validation Engine
- Implement 5-layer validation engine (Schema, Business Rules, Marketplace Rules, Semantic AI Validation, Grounding Verification).
- Connect existing Product Detail UI to real validation execution APIs.

### Phase 8: Human-in-the-Loop (HITL) Review Station
- Implement `ApprovalTask` entity and Review Queue APIs (`GET /api/v1/reviews`, `POST /api/v1/reviews/{id}/approve`, `reject`, `edit`).
- Connect existing `ReviewQueuePage` UI to real review task APIs with audit logging.

### Phase 9: Decoupled Canonical Model & Marketplace Adapters
- Implement `CanonicalProduct` schema and adapters (`MockAmazonAdapter`, `MockShopifyAdapter`, `WalmartAdapter`, `EbayAdapter`).
- Connect existing `MarketplacesPage` UI to real transformation and export endpoints.

### Phase 10: Real Analytics Telemetry & Production Docker Infrastructure
- Replace simulated metrics with real database-derived analytics (`GET /api/v1/analytics/dashboard`).
- Update `docker-compose.yml` to orchestrate `frontend`, `backend`, `ai-service`, `postgres` (with `pgvector`), `redis`, `kafka`, `minio`.
- Verify automated tests, OpenAPI/Swagger docs, and complete system end-to-end.
