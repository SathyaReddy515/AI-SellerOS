# 06 — High Level Architecture (HLD)

## 1. System Architecture Overview

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ Client Tier (React 18 + TypeScript + Vite + Tailwind CSS)                  │
│ App Shell • DataGrid • Grounded AI Inspector • Command Palette (Ctrl+K)    │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │ REST / WebSocket
┌─────────────────────────────────────▼───────────────────────────────────────┐
│ Core Platform Gateway (Spring Boot / Java 21)                               │
│ Ingestion Orchestrator • Tenant RBAC • Marketplace Mappers • Event Stream   │
└──────────────┬──────────────────────┬───────────────────────┬───────────────┘
               │                      │                       │
┌──────────────▼────────┐   ┌─────────▼─────────────┐  ┌──────▼──────────────┐
│ FastAPI AI Engine     │   │ PostgreSQL + pgvector │  │ Redis & Kafka        │
│ Extraction • Grounding│   │ Canonical Products    │  │ Async Processing     │
│ Seller & MP RAG       │   │ Vector Chunks         │  │ Pipeline Events      │
└───────────────────────┘   └───────────────────────┘  └──────────────────────┘
```

## 2. Distributed Workflow
1. **Ingestion**: Supplier files uploaded via React FE -> Processed asynchronously by Spring Boot pipeline.
2. **AI Processing**: Python FastAPI AI Engine executes extraction, semantic classification, and pgvector RAG retrieval.
3. **Validation & Escalation**: Rule Engine evaluates compliance. Items with confidence < 70% enter the Human-in-the-Loop Review Queue.
4. **Marketplace Export**: Canonical product schema is transformed by `AmazonMapper`, `ShopifyMapper`, `WalmartMapper`, or `EbayMapper`.
