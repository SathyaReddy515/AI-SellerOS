# 03 — Non-Functional Requirements Specification (NFRS)

## 1. Performance & Latency
- **NFR-1.1 Document Parsing**: Ingestion of 1,000-row supplier catalogs MUST complete in under 4.5 seconds ($p_{95}$).
- **NFR-1.2 AI Extraction**: Structured field extraction per product MUST take $<1.2$ seconds using parallel batch inference.
- **NFR-1.3 Vector RAG Search**: Semantic search over 50,000 embedded knowledge chunks MUST respond in $<120\text{ms}$.

## 2. Scalability & Throughput
- **NFR-2.1 Concurrency**: System MUST support 500 concurrent active seller sessions without degradation in page render latency ($<100\text{ms}$).
- **NFR-2.2 Processing Volume**: Event streaming engine (Kafka) MUST support throughput of $>10,000$ product extractions per minute.

## 3. Reliability & Availability
- **NFR-3.1 Service Uptime**: Platform API availability MUST meet $99.9\%$ SLA.
- **NFR-3.2 Fallback Resiliency**: If external LLM API endpoints experience timeout ($>5000\text{ms}$), system MUST degrade gracefully to local heuristic rules.

## 4. Security & Multi-Tenancy
- **NFR-4.1 Data Isolation**: All database queries MUST enforce strict Organization Tenant ID filters to eliminate cross-tenant data leaks.
- **NFR-4.2 Encryption**: Data at rest MUST be encrypted via AES-256; data in transit MUST enforce TLS 1.3.
