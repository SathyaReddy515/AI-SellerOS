# 15 — Human-in-the-Loop (HITL) Review Architecture

## Core Philosophy
> "Automate the predictable. Escalate the uncertain."

## HITL Escalation Criteria
An extracted product attribute is automatically escalated to the HITL Review Queue if:
1. **Low Confidence**: AI extraction confidence score < 70%.
2. **Missing Mandatory Attributes**: A marketplace (e.g. Amazon) mandates an attribute (e.g. Hydrostatic Head rating) that cannot be verified from document text.
3. **Price/Stock Anomalies**: Price varies > 50% from catalog average or SKU format is invalid.

## Review Station UX
Reviewers are presented with:
- Reason for escalation ("Material cannot be 100% verified from image alone").
- Current supplier value vs. AI RAG suggested value.
- Clickable source document evidence snippet and page number.
- 1-Click Approve, Reject, or Manual Override actions.
