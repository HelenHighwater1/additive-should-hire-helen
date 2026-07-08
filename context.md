# K-1 Schema Normalizer Visualizer — Project Context & Spec

## What this is and who it's for

This is a small, polished demo app built as part of a job application to **Additive** (additive.ai, now part of Thomson Reuters). Additive builds GenAI-powered tax document extraction for accountants in asset and wealth management: they turn K-1s, K-3s, and 65+ state form variants from PDF into structured Excel/JSON, with claimed >99% accuracy on characters of income and >95% on footnotes. Their customers are Big 4 firms, family offices, and private wealth groups.

**The thesis this demo argues:** most people assume the hard part of Additive's product is "reading the PDF" (OCR). The actually-hard systems problem is **normalization** — K-1 data varies by entity type (1065 partnership, 1120-S S-corp, 1041 trust, 8865 foreign partnership), by state (CA, NY, IL each have their own K-1 equivalents with different line numbering and terminology), and by form variant, but it all has to collapse into ONE clean, consistent, versioned schema that downstream tax software and APIs can rely on. Heterogeneous inputs → one canonical shape.

The demo makes that argument **visually and interactively**. The audience is Additive's engineers and founders reviewing an application. It should read as: "this person understood our real problem without being told."

## What the app does

A single-page interactive tool:

1. **Input selector:** the user picks a form (e.g., Federal K-1 1065, Federal K-1 1120-S, Federal K-1 1041, CA Schedule K-1 (565), NY IT-204-IP, IL Schedule K-1-P). Allow selecting 2–3 simultaneously for comparison.

2. **Source panel(s):** each selected form is shown as a stylized "document" card with its real-world field labels and line numbers (see Domain Data below). The forms should look visibly DIFFERENT from each other — different line numbers, different terminology, different fields present/absent — because that heterogeneity IS the point.

3. **Target panel:** the unified normalized JSON schema (canonical shape), rendered as a clean schema tree or pretty-printed JSON.

4. **The merge animation (the centerpiece):** when the user clicks "Normalize," animated lines/particles flow from each source field to its slot in the unified schema. Divergent inputs visibly converge. Fields that map 1:1 flow directly; fields that require transformation (e.g., CA's "Ordinary income (loss) from trade or business activities" → `income.ordinary_business`) show a small transform badge; fields with no source (nulls) and source fields with no target (residual/footnote bucket) are visually distinguished. Hovering a normalized field highlights every source field that feeds it, across all selected forms.

5. **Edge-case callouts:** a few deliberately chosen hard cases surfaced in the UI (see below) — this is where domain credibility lives.

## The unified schema (canonical target)

Use something like this as the normalized output shape. It doesn't need to be exhaustive, but it must be *plausible* to a tax engineer:

```json
{
  "schema_version": "1.0",
  "entity": {
    "entity_type": "partnership | s_corp | trust | foreign_partnership",
    "ein": "string",
    "name": "string",
    "tax_year": 2025,
    "jurisdiction": "US-FED | US-CA | US-NY | US-IL"
  },
  "partner": {
    "recipient_type": "individual | entity",
    "ownership_pct_start": 0.0,
    "ownership_pct_end": 0.0
  },
  "income": {
    "ordinary_business": null,
    "net_rental_real_estate": null,
    "other_net_rental": null,
    "interest": null,
    "ordinary_dividends": null,
    "qualified_dividends": null,
    "net_short_term_capital_gain": null,
    "net_long_term_capital_gain": null,
    "section_1231_gain": null,
    "other_income": []
  },
  "deductions": {
    "section_179": null,
    "charitable_contributions": null,
    "investment_interest_expense": null,
    "section_199A_qbi": null
  },
  "credits": [],
  "state_adjustments": [
    { "jurisdiction": "US-CA", "field": "income.ordinary_business", "adjustment": null, "reason": "CA/federal depreciation difference" }
  ],
  "footnotes": [
    { "id": "fn-1", "topic": "UBTI", "text": "string", "linked_fields": ["income.other_income[0]"], "structured": false }
  ],
  "provenance": [
    { "target": "income.ordinary_business", "source_form": "K-1 (1065)", "source_line": "Box 1", "transform": "direct" }
  ]
}
```

The `provenance` array matters: it demonstrates understanding that every normalized value must be traceable back to a source line — reviewers at accounting firms need auditability. Surface provenance in the UI on hover.

## Domain data (make the source forms real)

Use genuinely accurate line references — this is where the demo earns credibility. Hardcode this data; no backend needed.

**Federal Schedule K-1 (Form 1065) — partnership:**
- Box 1: Ordinary business income (loss)
- Box 2: Net rental real estate income (loss)
- Box 4a–4c: Guaranteed payments (⚠ exists for partnerships only — no 1120-S equivalent)
- Box 5: Interest income
- Box 6a/6b: Ordinary / Qualified dividends
- Box 8/9a: Net short-term / long-term capital gain
- Box 11: Other income — often "see attached statement" (footnote-driven)
- Box 20: Other information, code Z = Section 199A, code V used differently vs 1120-S (⚠ code collision across forms)

**Federal Schedule K-1 (Form 1120-S) — S corporation:**
- Box 1: Ordinary business income (loss) — same concept, same box number, different form
- Box 17, code V: Section 199A info (⚠ same concept as 1065 Box 20 code Z — different box AND different code letter)
- No guaranteed payments boxes (structural absence)

**Federal Schedule K-1 (Form 1041) — trust/estate:**
- Box 1: Interest income (⚠ Box 1 means INTEREST here, not ordinary business income — same box number, different meaning across forms; this is the killer example)
- Box 6: Ordinary business income
- Box 14: Other information with its own code system

**CA Schedule K-1 (565):**
- Mirrors federal line concepts but adds column (c) "California adjustment" and column (d) "Total amounts using California law" — one federal value becomes a (federal, adjustment, CA-law) triple
- Feeds `state_adjustments[]` in the schema

**NY IT-204-IP:**
- Own line numbering entirely; includes NY-source income allocation percentages (a concept with no federal equivalent → maps to `state_adjustments` / residual)

**IL Schedule K-1-P:**
- Separates income into IL-apportioned vs. non-apportioned columns

**Edge cases to explicitly showcase in the UI (pick a "hard cases" toggle or annotations):**
1. **Same box number, different meaning:** Box 1 = ordinary business income (1065/1120-S) vs. Box 1 = interest income (1041).
2. **Same concept, different location:** Section 199A = 1065 Box 20 code Z vs. 1120-S Box 17 code V.
3. **Structural absence:** guaranteed payments exist only for partnerships → normalized field is `null` with reason, not missing.
4. **One-to-many:** a single federal value fans out to a CA (federal / adjustment / CA-law) triple.
5. **Footnotes as first-class data:** Box 11 "see attached statement" → a footnote object with `linked_fields`, showing footnotes aren't an afterthought (Additive specifically markets footnote extraction).

## Tech constraints & priorities

- **Stack:** React + TypeScript + Vite, single-page app, no backend, all data hardcoded/static. Must deploy trivially to Vercel or GitHub Pages. Tailwind for styling. Framer Motion (or CSS/SVG) for the merge animation. Keep dependencies minimal.
- Note: Additive's actual stack is Python / GCP-AWS / Docker-K8s / Postgres / Redis — this demo is deliberately a frontend visualization, not a claim about their infra. Optional stretch (only if core is done): a tiny FastAPI endpoint that performs the normalization server-side, to nod at their Python stack. Do NOT start with this.
- **No fake AI.** Do not simulate OCR, do not pretend an LLM is running. The demo is about the schema/normalization layer that sits AFTER extraction. Be honest in the UI copy: "extraction is assumed; this visualizes normalization."

## Priorities, in order

1. **The insight must be legible in 10 seconds.** A reviewer glancing at it should immediately see: many different-shaped inputs → one canonical schema. If the animation is pretty but the point is muddy, it fails.
2. **Domain credibility.** Real box numbers, real form names, the five edge cases above. One accurate "Box 1 means different things" callout is worth more than 50 generic fields.
3. **Visual polish.** This will be judged partly as craft. Professional, restrained, "fintech dashboard" aesthetic — not a toy. Dense-but-clean, good typography, subtle motion. Think Linear/Stripe-docs energy, not confetti.
4. **Provenance & auditability surfaced in UI.** Hover any normalized field → see source form + line + transform type.
5. **Small scope, finished.** 3–6 source forms, ~12–20 fields each, one great animation, one edge-case showcase. Cut anything that threatens polish.

## Explicitly out of scope

- No file upload, no PDF parsing, no OCR
- No auth, no persistence, no backend (unless stretch goal reached)
- No exhaustive coverage of all 65 state forms — 3 states is enough; a "+62 more states" label makes the scale point cheaply
- No claims of affiliation with Additive; footer should say something like "Concept demo inspired by the normalization problem in pass-through tax document processing. Not affiliated with Additive/Thomson Reuters."

## Definition of done

- Deployed, shareable URL
- Selecting 1065 + 1041 + CA-565 and hitting "Normalize" produces the converging animation and a filled canonical JSON with provenance
- The Box 1 collision and 199A relocation edge cases are discoverable in the UI
- README explains the thesis in 3 sentences and how to run locally