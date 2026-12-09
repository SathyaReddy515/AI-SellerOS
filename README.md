# AI SellerOS — AI-Powered E-Commerce Seller Operations Platform

> **"Turn messy supplier data into validated, marketplace-ready product catalogs with minimal manual work."**

AI SellerOS is a modern, AI-native B2B SaaS platform engineered to transform unstructured supplier files (CSV, XLSX, PDF spec sheets, DOCX manuals, product images) into validated, marketplace-ready catalog feeds for **Amazon**, **Shopify**, **Walmart**, and **eBay**.

---

## 🌟 Core Product Features

- 🎨 **Original Design System**: Minimal, modern visual architecture inspired by Linear, Stripe, and Vercel with high-density data tables, custom dark/light themes, and custom badges.
- 🔍 **Global Command Palette (`Ctrl/Cmd + K`)**: Instant keyboard navigation across products, catalogs, review items, and RAG knowledge.
- ⚡ **Multi-Stage Processing Pipeline**: Real-time progress feedback (`Upload -> Document Processing -> Product Extraction -> Classification -> AI Enrichment -> Validation -> Review`).
- 🛡️ **Grounded AI Visual Language**: Every AI-generated field displays confidence levels (High/Med/Low), 1-click source document inspection drawers, and human approval/override controls.
- 🧠 **Dual Grounded RAG Engine**: Integrated vector store (pgvector) searching Seller Knowledge (brand guides, manuals) and Marketplace Compliance Rules.
- 🚨 **Human-in-the-Loop (HITL) Review Station**: Prioritized escalation for uncertain AI extractions (<70% confidence) or missing mandatory attributes.
- 🔄 **Decoupled Marketplace Mappers**: Transform canonical schema into Amazon Flat Files, Shopify REST/GraphQL JSON, Walmart Spec 4.2, and eBay Inventory models.
- 📊 **Catalog Health & AI Telemetry**: Interactive graphs tracking automation rate (91.4%), latency breakdowns, and confidence distribution.

---

## 📁 System Architecture & Directory Structure

```text
ai-seller-os/
├── frontend/                 # React 18 + TypeScript + Vite + Tailwind CSS + Recharts
│   ├── src/
│   │   ├── components/       # Design System UI Library (DataGrid, AIField, SourceCitation, etc.)
│   │   ├── data/             # 100 Products Demo Dataset + Edge Cases
│   │   ├── features/         # Catalog, Product, Review Queue, Knowledge, Marketplaces, Analytics
│   │   ├── layouts/          # AppShell Navigation & Role Switcher
│   │   ├── pages/            # 8 Workspace Views (Dashboard, Catalogs, Products, Review Queue, KB, etc.)
│   │   └── types/            # Canonical product & review schemas
├── ai-service/               # Python FastAPI AI & RAG Vector Engine
│   ├── app/
│   │   ├── api/              # Extraction & RAG retrieval endpoints
│   │   ├── prompts/          # Versioned prompt management
│   │   └── schemas/          # Pydantic models for product extraction & grounding
├── backend/                  # Java 21 / Spring Boot Service & Core Platform Logic
│   ├── src/main/java/com/selleros/
│   │   ├── marketplace/      # Amazon, Shopify, Walmart, eBay mappers
│   │   └── SellerOSApplication.java
│   └── src/main/resources/db/migration/ # Flyway PostgreSQL + pgvector schemas
├── infrastructure/           # Docker Compose & Nginx manifests
├── docs/                     # 21 Comprehensive architectural & functional documentation files
│   └── diagrams/             # 13 Mermaid diagrams (HLD, LLD, ERD, RAG Pipeline, HITL Workflow)
└── seed/                     # Demo dataset configuration
```

---

## 🚀 Quickstart & Local Development

### Prerequisites
- Node.js v20+
- Python 3.11+
- Java 21 & Maven
- Docker & Docker Compose (optional for full containerized stack)

### 1. Running the React Frontend Workspace

```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Running the Python AI & RAG Engine

```bash
cd ai-service
pip install -r requirements.txt
python app/main.py
```
API Documentation available at [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Running with Docker Compose

```bash
docker-compose up --build
```

---

## 📖 Complete Documentation Suite

All 21 specification files are located in `docs/`:
1. `01-product-requirements.md`
2. `02-functional-requirements.md`
3. `03-non-functional-requirements.md`
4. `04-user-workflows.md`
5. `05-ui-ux-design-system.md`
6. `06-hld.md`
7. `07-lld.md`
8. `08-database-design.md`
9. `09-ai-architecture.md`
10. `10-rag-architecture.md`
11. `11-prompt-engineering.md`
12. `12-api-specification.md`
13. `13-event-driven-architecture.md`
14. `14-security.md`
15. `15-human-in-the-loop.md`
16. `16-marketplace-integration.md`
17. `17-testing.md`
18. `18-deployment.md`
19. `19-observability.md`
20. `20-ai-evaluation.md`
21. `21-roadmap.md`

Architecture diagrams rendered in Mermaid format are stored under `docs/diagrams/`.

---

## 🏆 Principles & Quality Bar
- **AI assists, code guarantees**: AI handles interpretation and extraction; deterministic code handles price rules, SKU generation, and marketplace schema transformations.
- **Never blindly trust AI**: Every extraction features confidence scores, grounding source citations, and HITL review routing.
- **Grounded AI**: Refuses unsupported claims by validating extractions against supplier source evidence.
