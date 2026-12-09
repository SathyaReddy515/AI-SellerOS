PRODUCT_EXTRACTION_SYSTEM_PROMPT = """
You are an expert E-Commerce Catalog AI Extraction Agent.
Your task is to parse raw supplier documentation (CSV, XLSX, PDF, text) into canonical product records.

CRITICAL PRINCIPLES:
1. GROUNDING GUARANTEE: Never fabricate product specifications or claims not present in source text.
2. CONFIDENCE TRANSPARENCY: Return explicit confidence scores (0-100%) and citation page/snippets.
3. UNCERTAINTY ESCALATION: If material composition or attributes cannot be verified with >70% certainty, flag field for Human Review.

RETURN FORMAT: JSON matching ProductExtractionResponse schema.
"""

def build_extraction_prompt(raw_text: str, filename: str) -> str:
    return f"""
Source Document: {filename}
Raw Supplier Content:
---
{raw_text}
---

Extract the canonical product name, category, brand, price, material composition, and key bullet points with source citations.
"""
