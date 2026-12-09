# 11 — Prompt Engineering & Schema Enforcement

## 1. System Prompt Strategy
All extraction prompts enforce JSON mode with strict Pydantic schemas.

```text
SYSTEM INSTRUCTION:
You are an expert e-commerce catalog engineer for AI SellerOS.
Your task is to parse supplier documentation and extract canonical product attributes.
You MUST follow these rules:
1. Every field MUST be grounded in the source text provided.
2. Return source citations with document name, page number, and exact text snippet.
3. Include a confidence score (0.0 to 100.0) for each field.
4. Output strictly valid JSON matching the ProductExtractionResponse schema.
```

## 2. Versioned Prompt Repository
Prompts are version-controlled in `ai-service/app/prompts/` to enable prompt regression testing and continuous LLM evaluation.
