# 13 — Kafka Asynchronous Event Architecture

## Event Topics & Versioning
AI SellerOS uses Apache Kafka for asynchronous catalog processing events:

- `product.file.uploaded.v1`: Emitted when raw supplier catalog file is saved to MinIO object storage.
- `document.processing.completed.v1`: Emitted when OCR and table extraction worker finishes text parsing.
- `product.extracted.v1`: Emitted when Python FastAPI AI engine completes structured attribute extraction.
- `product.validation.completed.v1`: Emitted when rule validation engine calculates compliance.
- `product.review.required.v1`: Emitted when confidence score $< 70\%$ or mandatory fields are missing.
- `product.published.v1`: Emitted when canonical product is exported to Amazon, Shopify, Walmart, or eBay feeds.

## Idempotency Guarantee
Consumers compute a deterministic idempotency key:
`idempotencyKey = SHA256(orgId + catalogId + sku)`
Duplicate event deliveries within transaction boundaries are safely ignored.
