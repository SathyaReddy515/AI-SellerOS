# 01 — Product Requirements Document (PRD)

## 1. Vision & Executive Summary
**AI SellerOS** is an AI-powered e-commerce operations platform designed to transform unstructured supplier documents (CSV, XLSX, PDF, DOCX, Product Images) into validated, marketplace-ready product catalogs for Amazon, Shopify, Walmart, and eBay.

### Core Value Proposition
> "Turn messy supplier data into validated, marketplace-ready product catalogs with minimal manual work."

---

## 2. Target Persona & User Roles
1. **E-Commerce Seller**: Primary user uploading catalogs, reviewing health metrics, and publishing listings.
2. **Catalog Manager**: Manages multi-brand catalog imports, SKU variants, and marketplace category mapping.
3. **HITL Reviewer**: Inspects low-confidence AI extractions and resolves attribute discrepancies.
4. **Organization Admin**: Configures RBAC permissions, marketplace API keys, and RAG knowledge bases.

---

## 3. Key Product Capabilities
- **Multi-Format Ingestion**: Ingest CSV, XLSX, PDF spec sheets, DOCX manuals, and ZIP image bundles.
- **Document AI & Attribute Extraction**: Extraction of title, brand, material, dimensions, and variants with confidence scores.
- **Dual RAG Engine**: Seller Knowledge RAG (brand guides, manuals) + Marketplace Compliance RAG (listing rules, claim policies).
- **Human-in-the-Loop Review Queue**: Prioritized escalation of low-confidence (<70%) or invalid attributes.
- **Canonical Marketplace Mapping**: Decoupled schema mapping to Amazon, Shopify, Walmart, and eBay APIs.
