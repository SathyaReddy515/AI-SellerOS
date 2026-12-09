# 04 — User Workflows & Journey Mapping

## Workflow 1: Supplier Catalog Ingestion & Extraction Pipeline
1. **Catalog Upload**: Seller selects target marketplace (Amazon/Shopify/Walmart/eBay) and drops supplier catalog file (`.xlsx`, `.csv`, `.pdf`).
2. **Pipeline Progress**: Multi-stage indicator updates in real-time (`Upload -> Parsing -> AI Extraction -> Classification -> Validation`).
3. **Canonical Data Review**: Extracted product records populate the high-density `DataGrid` view.

```mermaid
sequenceDiagram
    autonumber
    User->>Frontend: Drag & Drop Catalog File
    Frontend->>Backend: POST /api/v1/catalogs/upload
    Backend->>MinIO: Store raw file artifact
    Backend->>AIService: POST /api/v1/extract-product
    AIService->>Backend: Canonical Product + Confidence Scores
    Backend->>DB: Save to PostgreSQL
    Backend->>Frontend: Update DataGrid state
```

## Workflow 2: Grounded Source Citation Inspection
1. Seller clicks any AI-extracted field in `ProductsPage`.
2. Grounded Evidence Drawer opens from the right, showing document title, page number, and highlighted snippet.
3. Seller confirms grounded source evidence or manually overrides value.

## Workflow 3: Human-in-the-Loop Escalation
1. Low-confidence extractions ($<70\%$) route automatically to `ReviewQueuePage`.
2. Reviewer inspects side-by-side original value vs. AI suggested value.
3. 1-click Approve or Edit updates canonical product and clears item from review station.
