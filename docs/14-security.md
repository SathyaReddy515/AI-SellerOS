# 14 — Security Architecture & Multi-Tenant Compliance

## 1. Authentication & JWT Token Flow
- **Token Type**: HMAC-SHA256 Signed JWT Tokens.
- **Header**: `Authorization: Bearer <token>`.
- **Claims**: `sub` (email), `orgId` (tenant UUID), `role` (RBAC level).

## 2. Role-Based Access Control (RBAC)
- `OWNER` / `ADMIN`: Full tenant administrative privileges.
- `CATALOG_MANAGER`: Upload catalogs and manage products.
- `REVIEWER`: Approve or reject low-confidence HITL tasks.
- `VIEWER`: Read-only access to catalogs and analytics dashboard.

## 3. Data Isolation & Privacy
- All queries strictly append `organization_id = :currentOrgId`.
- MinIO object storage partitions bucket storage by tenant ID (`/tenants/{orgId}/catalogs/`).
