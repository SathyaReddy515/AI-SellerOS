# 05 — UI/UX Design System Specification

## 1. Design Philosophy
The AI SellerOS interface is designed to feel minimal, modern, highly information-dense, and visually calm—drawing structural inspiration from modern B2B platforms like Linear, Stripe, and Vercel.

---

## 2. Semantic Color System

| Token | Light Value | Dark Value | Usage |
| :--- | :--- | :--- | :--- |
| `background` | `#f8fafc` | `#090d16` | Main window backdrop |
| `surface` | `#ffffff` | `#111726` | Card and DataGrid panels |
| `surface-elevated` | `#f1f5f9` | `#1a2236` | Headers, hover states, badges |
| `border` | `#e2e8f0` | `#1e293b` | Primary container borders |
| `text-primary` | `#0f172a` | `#f8fafc` | Main headings & table text |
| `text-muted` | `#94a3b8` | `#64748b` | Secondary captions & SKU text |
| `ai-purple` | `#8b5cf6` | `#8b5cf6` | AI indicators & grounding badges |
| `confidence-high` | `#10b981` | `#10b981` | Verified extractions (≥90%) |
| `confidence-medium` | `#f59e0b` | `#f59e0b` | Review suggested (70-90%) |
| `confidence-low` | `#ef4444` | `#ef4444` | Escalated to HITL (<70%) |

---

## 3. Grounded AI Visual Language
Every AI-generated field MUST feature:
1. **AI Badge**: Visual indicator denoting AI extraction.
2. **Confidence Pill**: Semantic confidence level (High, Medium, Low) + percentage.
3. **Source Citation Link**: Clickable link to inspect the exact document passage and page number.
4. **Human Control Actions**: 1-click Approve, Edit, or Override actions.
