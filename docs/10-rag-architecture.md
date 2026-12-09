# 10 — Grounded RAG Architecture

## 1. Dual Vector Knowledge Bases
AI SellerOS implements two decoupled RAG knowledge collections:

1. **Marketplace RAG**: Contains Amazon Listing Policies, Walmart Data Standards, Shopify API Constraints, prohibited claim rules, and category mandatory attributes.
2. **Seller RAG**: Contains supplier technical specification sheets, brand guidelines, warranty policies, and product manuals.

---

## 2. RAG Pipeline Flow

```text
Document Upload → Text Extraction → Semantic Chunking → Embedding (OpenAI / HuggingFace) → pgvector HNSW Index
                                                                                                 │
User Query / Field Extraction ← Grounded Answer Synthesis ← Top-K Vector Search ◄───────────────┘
```

---

## 3. Grounding & Anti-Hallucination Controls
- **Source Citation Enforcement**: Every RAG answer MUST reference the exact document title, page number, and extracted snippet.
- **Strict Grounding Refusal**: If a product claim (e.g. "Waterproof rating 20,000mm") is missing from source documents, the AI Service is strictly prohibited from inventing numerical values. The attribute is assigned low confidence and routed to Human Review.
