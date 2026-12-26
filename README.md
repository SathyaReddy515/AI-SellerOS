# AI SellerOS — Multi-Project AI Catalog Operations Platform

> **Turn unstructured supplier catalogs (PDFs, CSVs, XLSX, spec sheets) into validated, marketplace-ready product feeds for Amazon, Shopify, Walmart, and eBay — with grounded source citations, multi-project isolation, and Human-in-the-Loop (HITL) governance.**

🌐 **Live Frontend (Vercel):** [https://ai-selleros-frontend.vercel.app/#/](https://ai-selleros-frontend.vercel.app/#/)  
⚙️ **Live Backend API (Render):** [https://ai-selleros-backend.onrender.com/actuator/health](https://ai-selleros-backend.onrender.com/actuator/health)

---

## 🎯 Why This Project Matters (Recruiter & Engineering Summary)

E-commerce sellers and wholesale suppliers spend weeks manually normalizing inconsistent factory spreadsheets and technical PDFs into strict marketplace schemas. **AI SellerOS** solves this with a polyglot, multi-service architecture built around one core engineering principle:

> **AI assists with interpretation; deterministic code guarantees schema, pricing, and state integrity.**

### Key Engineering Highlights
- **Polyglot Microservice Architecture:** React 18 + TypeScript (Vite) frontend, Java 21 / Spring Boot 3.2.4 core REST gateway, Python 3.11 / FastAPI AI & RAG service, PostgreSQL 16 + `pgvector`, and Redis.
- **Multi-Project Workspace Isolation:** Users land on a Multi-Project Dashboard after sign-in where every project operates as an isolated tenant workspace (`project_id` foreign keys across PostgreSQL tables, backend organization/project ownership validation via `ProjectAuthorizationService`, and keyed React providers + React Query invalidation to prevent cross-project state leakage).
- **Grounded AI with Source Citations:** Extracted product attributes carry confidence scores (`0–100%`) and document-level evidence (`document_name`, `page`, `extracted_snippet`, `relevance_score`) inspectable in a Split-Screen Proof modal.
- **Transactional Human-in-the-Loop (HITL) Workflow:** Low-confidence fields escalate to an AI Review Queue (`PENDING -> APPROVED | EDITED | REJECTED`), protected on the backend with `409 Conflict` duplicate-operation guards, atomic canonical product updates, and an immutable `review_history` audit table.
- **Decoupled Marketplace Schema Engine:** Strategy pattern mappers (`AmazonMapper`, `ShopifyMapper`, `WalmartMapper`, `EbayMapper`) paired with a dedicated per-project **E-Commerce Mapping** studio and live JSON/TSV feed generation.
- **Production Cloud & Container Deployment:** Deployed across **Vercel** (SPA frontend) and **Render** (`render.yaml` Blueprint orchestrating Dockerized Spring Boot, FastAPI, and PostgreSQL 16), plus full local orchestration via `docker-compose.yml`.

---

## 🏗️ System Architecture

### 1. High-Level Multi-Service Architecture

```mermaid
flowchart LR
    User["Operator / Catalog Manager"] -->|"HTTPS"| Vercel["Vercel CDN: React 18 + TypeScript SPA"]
    Vercel -->|"REST API + JWT Bearer"| Backend["Render Web Service: Java 21 Spring Boot API"]
    Vercel -.->|"Local Persistence Fallback"| LocalStorage["Browser State Isolation"]

    Backend -->|"JDBC + Flyway V1/V2"| DB["PostgreSQL 16 + pgvector"]
    Backend -->|"HTTP /api/v1"| AIService["Render Web Service: Python FastAPI AI & RAG"]
    AIService -->|"Vector Similarity"| DB
    Backend -.->|"Cache / Queue Config"| Redis["Redis"]
```

### 2. Multi-Project Catalog, HITL Review & Syndication Pipeline

```mermaid
flowchart TD
    Auth["User Signs In"] --> Dashboard["Project Dashboard (Create / Open / Switch Project)"]
    Dashboard --> Workspace["Isolated Project Workspace (Scoped by projectId)"]

    Workspace --> Ingest["1. Upload Supplier File (PDF / CSV / XLSX)"]
    Ingest --> Extract["2. AI Extraction & RAG Grounding"]
    Extract --> Gate{"Confidence >= Threshold?"}

    Gate -->|"Yes (Pass)"| Products["Canonical Products Master"]
    Gate -->|"No (Review Required)"| ReviewQueue["3. HITL AI Review Queue"]

    ReviewQueue -->|"Approve / Override"| Accepted["Accepted Products + Audit History"]
    ReviewQueue -->|"Reject AI Suggestion"| Rejected["Rejected Products + Audit History"]
    Accepted --> Products

    Products --> Mapping["4. Dedicated E-Commerce Mapping Studio"]
    Mapping --> Feeds["5. Marketplace Hub (Amazon / Shopify / Walmart / eBay Feeds)"]
```

### 3. Database Schema & Project Isolation (PostgreSQL + Flyway)

Database migrations live in `backend/src/main/resources/db/migration/`:
- **`V1__init_schema.sql`**: Enables `uuid-ossp` and `vector` (`pgvector`) extensions; creates `organizations`, `users`, `catalogs`, `products`, and `knowledge_chunks` (`vector(1536)`).
- **`V2__multi_project_workspace.sql`**: Introduces `projects`, `review_tasks`, `review_history`, `ecommerce_mappings`, and `mapping_history`, adds indexed `project_id` isolation columns across `catalogs`, `products`, `knowledge_chunks`, and `review_tasks`, and seeds the default enterprise organization.

---

## 🛠️ Tech Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend** | React 18.2, TypeScript 5.2, Vite 5.1, Tailwind CSS 3.4, TanStack React Query 5, Recharts 2.12, Lucide Icons |
| **Core Backend** | Java 21, Spring Boot 3.2.4 (Web, Security, Data JPA, Actuator, Kafka), Flyway 10.10, JJWT 0.12.5, Maven |
| **AI & RAG Service** | Python 3.11, FastAPI 0.110+, Uvicorn, Pydantic 2.6+, NumPy, Tiktoken |
| **Database & Cache** | PostgreSQL 16 + `pgvector`, Redis (`redis:alpine`) |
| **DevOps & Cloud** | Vercel (`frontend/vercel.json`), Render Blueprint (`render.yaml`), Docker & Docker Compose, Nginx |

---

## ✨ Core Application Modules

| Module | Key Capabilities |
| :--- | :--- |
| **Landing & AI Guide** | Application-centric overview, interactive 4-stage pipeline infographic, AI Agent fleet showcase, and embedded LangChain-style onboarding assistant (`SellerOSChatBot`). |
| **Project Dashboard** | Post-login workspace hub with recently opened projects, search, type/status filtering, and Create, Rename, Duplicate, Archive, and Delete actions. |
| **Overview & Analytics** | Project-scoped catalog readiness metrics, automation rate, confidence distribution charts, and quick escalation shortcuts. |
| **Catalogs & Delivery Sync** | Multi-format supplier ingestion (`FileUploader`), per-catalog health scores, and Carrier Delivery Partner reconciliation diffs (DIM weight verification). |
| **Products Master** | High-density data grid with progressive disclosure drawers, bulk actions, single-SKU editing, and **Split-Screen Proof** comparing AI values to PDF source citations. |
| **AI Review & Audit Trail** | Dedicated tabs for **Pending Queue**, **Accepted Products**, **Rejected Products**, and **Review History** with inline manual override, bulk approval, and reopen support. |
| **E-Commerce Mapping** | Project-isolated attribute mapper for Amazon, Shopify, Walmart, and eBay with rule transformations (`DIRECT`, `MARGIN_PLUS_18`, `TRIM_80`, etc.), live JSON preview, and mapping change history. |
| **Marketplace Hub** | Channel gateway configuration (`OAuth 2.0 / SP-API`), dynamic channel pricing & margin guard calculator, 1-click multi-channel push, and downloadable `.tsv`/`.json` feed audit logs. |
| **Knowledge Base (RAG)** | Project-scoped document store and semantic compliance query interface backed by `pgvector` citations. |
| **Project Settings & RBAC** | Two-role access governance (`Admin`, `Catalog Manager`), project metadata editing, LLM provider selection, and HITL confidence threshold controls. |

---

## 🔌 REST API Overview

### Spring Boot Core Gateway (`/api/v1`)
- **Auth (`/auth`)**: `POST /register`, `POST /login`, `GET /me` (JWT Bearer authentication).
- **Projects (`/projects`)**: `GET`, `GET /{projectId}`, `POST`, `PUT /{projectId}`, `POST /{projectId}/open`, `POST /{projectId}/archive`, `POST /{projectId}/duplicate`, `DELETE /{projectId}`.
- **Catalogs & Products**: `GET/POST/DELETE /catalogs?projectId=...`, `POST /catalogs/{id}/upload`, `GET/POST/DELETE /products?projectId=...`, `POST /products/{id}/approve`, `POST /products/bulk-approve`.
- **HITL Reviews (`/reviews`)**: `GET ?projectId=...&status=...`, `GET /history?projectId=...`, `POST /{id}/approve`, `POST /{id}/reject`, `POST /{id}/reopen`.
- **E-Commerce Mappings (`/projects/{projectId}/mappings`)**: `GET`, `POST`, `PUT /{mappingId}`, `DELETE /{mappingId}`, `GET /history`.
- **Marketplaces, Knowledge & Analytics**: `GET /marketplaces`, `POST /marketplaces/{id}/map`, `GET /marketplaces/{id}/export`, `GET/DELETE /knowledge`, `POST /knowledge/query`, `GET /analytics/dashboard`.

### Python FastAPI AI Service (`/api/v1`)
- `GET /health` — Service health probe.
- `POST /extract-product` — Grounded attribute extraction with confidence & source citations.
- `POST /rag-query` — Semantic retrieval over compliance rules and brand guidelines.
- `POST /classify` — Product taxonomy node classification.
- `POST /validate` — Target marketplace rule validation.

---

## 📁 Repository Structure

```text
AI SellerOS/
├── frontend/                  # React 18 + TypeScript + Vite + Tailwind SPA (Vercel)
│   ├── src/
│   │   ├── components/        # DataGrid, SplitProofInspectorModal, ChannelPushModal, SellerOSChatBot, etc.
│   │   ├── context/           # AuthContext, ProjectContext, CatalogContext, ReviewContext
│   │   ├── layouts/           # AppShell with sidebar navigation & Header Project Switcher
│   │   ├── pages/             # LandingPage, ProjectDashboardPage, EcommerceMappingPage, ReviewQueuePage, etc.
│   │   ├── services/          # API clients scoped by projectId with resilient fallback
│   │   └── types/             # CanonicalProduct, Project, ReviewHistoryItem, EcommerceAttributeMapping
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vercel.json
├── backend/                   # Java 21 + Spring Boot 3.2.4 API Gateway (Render)
│   ├── src/main/java/com/selleros/
│   │   ├── ai/                # AIServiceClient (HTTP bridge to FastAPI AI service)
│   │   ├── analytics/         # Dashboard telemetry endpoint
│   │   ├── auth/              # JWT auth, SecurityConfig, Organization & User entities
│   │   ├── catalog/           # Project-scoped catalog ingestion & management
│   │   ├── config/            # DatabaseUrlInitializer (Render DATABASE_URL -> JDBC converter)
│   │   ├── knowledge/         # Project-scoped RAG knowledge chunks & search
│   │   ├── marketplace/       # Marketplace mappers & per-project MappingController
│   │   ├── product/           # CanonicalProduct CRUD & approval endpoints
│   │   ├── project/           # ProjectController & ProjectAuthorizationService
│   │   └── review/            # Transactional HITL ReviewController & ReviewHistory
│   ├── src/main/resources/db/migration/ # Flyway V1 & V2 PostgreSQL + pgvector schemas
│   └── Dockerfile
├── ai-service/                # Python 3.11 + FastAPI AI & RAG Engine (Render)
│   ├── app/
│   │   ├── api/               # Extraction, classification, validation & RAG endpoints
│   │   ├── prompts/           # Prompt templates
│   │   └── schemas/           # Pydantic schemas for grounded extractions
│   ├── Dockerfile
│   └── requirements.txt
├── docs/                      # Architecture docs & Mermaid diagrams
├── docker-compose.yml         # Full 5-service local container stack
└── render.yaml                # Render Blueprint (PostgreSQL 16 + Backend + AI Service)
```

---

## 🚀 Running Locally

### Option 1: Full Container Stack (Docker Compose)
```bash
docker compose up --build
```
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:8080/actuator/health`
- **AI Service Docs:** `http://localhost:8000/docs`

### Option 2: Run Services Individually

**1. Frontend (`Node 20+`):**
```bash
cd frontend
npm install
npm run dev
```

**2. AI Service (`Python 3.11+`):**
```bash
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**3. Backend (`Java 21` + `Maven` + `PostgreSQL 16` with `pgvector`):**
```bash
cd backend
mvn spring-boot:run
```

---

## ☁️ Production Deployment Architecture

1. **Render Blueprint (`render.yaml`):**
   - Provisions `selleros-db` (PostgreSQL 16), `ai-selleros-backend`, and `ai-selleros-ai-service`.
   - `DatabaseUrlInitializer` automatically parses Render's `DATABASE_URL` into JDBC properties at startup.
2. **Vercel (`frontend/`):**
   - Root Directory set to `frontend`, built via `npm run build` (`tsc && vite build`), with `vercel.json` handling SPA route rewrites.
   - Environment variable `VITE_API_BASE_URL` points to `https://<backend-host>.onrender.com/api/v1`.
