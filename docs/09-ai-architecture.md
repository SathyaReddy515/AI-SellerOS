# 09 — AI Architecture & LLM Inference Pipeline

## 1. System Overview
The AI Architecture decouples interpretative extractions from deterministic business rules.

```mermaid
graph LR
    Input[Supplier Unstructured File] --> OCR[Multimodal OCR & Layout Engine]
    OCR --> Extraction[JSON Structured LLM Extraction]
    Extraction --> Grounding[Citation & Source Evidence Grounder]
    Grounding --> Confidence[Confidence Scoring & Calibration Engine]
    Confidence --> Route{Confidence >= 70% & Schema Valid?}
    Route -->|Yes| Auto[Canonical Product Store]
    Route -->|No| HITL[Human-in-the-Loop Review Station]
```

## 2. Confidence Calibration Model
Each AI field calculation uses weighted confidence formula:
$$\text{Confidence} = 0.40 \times S_{\text{similarity}} + 0.35 \times C_{\text{llm\_logprobs}} + 0.25 \times V_{\text{schema\_valid}}$$

- **High Confidence ($\ge 90\%$)**: Auto-validated, bypasses human review.
- **Medium Confidence ($70 - 89\%$)**: Auto-validated with warning flag.
- **Low Confidence ($< 70\%$)**: Escalated to Human-in-the-Loop station.
