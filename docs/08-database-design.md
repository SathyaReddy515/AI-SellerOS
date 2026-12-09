# 08 — Database Schema & Data Modeling

## PostgreSQL + pgvector Schema Overview

Core database tables and relationships:

- `organizations`: Tenant isolation boundary (id, name, plan, created_at).
- `users`: Multi-tenant user RBAC roles (SELLER, CATALOG_MANAGER, REVIEWER, ADMIN).
- `catalogs`: Supplier import job tracking (total_products, processed_products, health_score, status).
- `products`: Canonical product catalog independent of target marketplaces (sku, title, category, price, attributes JSON, overall_confidence).
- `knowledge_chunks`: Dual RAG vector store using `vector(1536)` HNSW indexes.
- `audit_logs`: Tenant audit trail for HITL human overrides and approvals.
