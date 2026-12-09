# 12 — API Specification (OpenAPI 3.0 Standard)

## Core REST Endpoints Summary

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Register new organization & admin user | Public |
| `POST` | `/api/v1/auth/login` | Authenticate and obtain JWT token | Public |
| `GET` | `/api/v1/catalogs` | List supplier catalogs | Bearer JWT |
| `POST` | `/api/v1/catalogs/{id}/upload` | Upload catalog file artifact | Bearer JWT |
| `GET` | `/api/v1/products` | Query products (status, catalogId filters) | Bearer JWT |
| `POST` | `/api/v1/products/{id}/approve` | Approve single product listing | Bearer JWT |
| `POST` | `/api/v1/products/bulk-approve` | Bulk approve list of product IDs | Bearer JWT |
| `GET` | `/api/v1/reviews` | List HITL review queue tasks | Bearer JWT |
| `POST` | `/api/v1/reviews/{id}/approve` | Approve HITL review task | Bearer JWT |
| `POST` | `/api/v1/knowledge/query` | RAG semantic vector search | Bearer JWT |
| `POST` | `/api/v1/marketplaces/{id}/map` | Map canonical product to target feed schema | Bearer JWT |
| `GET` | `/api/v1/analytics/dashboard` | Telemetry health and metrics | Bearer JWT |
