# 07 — Low-Level System Design (LLD)

## 1. Class Architecture & Package Blueprint

```mermaid
classDiagram
    class CatalogController {
        +getCatalogs()
        +uploadSupplierCatalog(file)
    }
    class ProductController {
        +getProducts(status, catalogId)
        +approveProduct(id)
        +bulkApproveProducts(ids)
    }
    class ReviewController {
        +getReviewQueue(status)
        +approveReviewTask(id)
        +rejectReviewTask(id, override)
    }
    class AIServiceClient {
        +extractProduct(catalogId, filename, text)
        +queryRAG(query, collection)
    }
    CatalogController --> AIServiceClient
    ProductController --> CanonicalProductEntity
    ReviewController --> ReviewTaskEntity
```

## 2. Component Design Patterns
- **Repository Pattern**: Spring Data JPA repositories handling multi-tenant entity CRUD.
- **Adapter Pattern**: Decoupled marketplace mappers (`AmazonMapper`, `ShopifyMapper`, `WalmartMapper`, `EbayMapper`).
- **Chain of Responsibility**: 5-layer validation pipeline (Schema -> Business Rules -> Marketplace Rules -> AI Grounding -> Semantic Rules).
