# AGENTS.md — K-1 Schema Normalizer Visualizer

Read `context.md` first. It is the source of truth for scope, thesis, and priorities.
This file adds working agreements, design rules, and risk guardrails on top of it.

## What we're building (one line)

An interactive SPA that shows heterogeneous K-1 forms (federal + state) converging
into one canonical, versioned, provenance-tracked JSON schema — arguing that
normalization, not OCR, is the hard problem in tax document processing.

## Non-negotiables

1. **Domain accuracy over everything.** The audience is tax-adjacent engineers.
   A single wrong box number costs more credibility than the whole demo earns.
   Every box/line reference must be verified against the actual 2024/2025 IRS or
   state form before it ships. Never invent a box number. If unsure, check the
   real form (irs.gov PDFs, CA FTB, NY DTF, IL DOR) or cut the field.
2. **The insight in 10 seconds.** Many different-shaped inputs → one canonical
   schema. Every layout/animation decision is subordinate to that legibility.
3. **No fake AI.** No simulated OCR, no fake LLM. UI copy states plainly:
   extraction is assumed; this visualizes the normalization layer after it.
4. **Small and finished beats big and rough.** If a feature threatens polish,
   cut the feature.

## Key decisions (locked)

- **Stack:** Vite + React + TypeScript + Tailwind + Framer Motion. No backend.
  No shadcn/ui, no component kit — hand-rolled components. Deploy: GitHub → Vercel.
- **Forms:** All 6 forms selectable. Four are "deep" (full field sets, carry the
  edge cases): K-1 1065, K-1 1120-S, K-1 1041, CA Schedule K-1 (565). Two are
  "light" (~8–10 fields, prove the state-scale point): NY IT-204-IP, IL K-1-P.
  A "+62 more state forms" label makes the scale point cheaply.
- **Max 3 forms selected at once** (comparison stays readable; animation stays cheap).
- **Plausible dollar amounts** on all source fields; internally consistent
  (e.g., CA triple = federal + adjustment; totals roughly reconcile).
- **Fully responsive — mobile AND desktop are first-class.** A reviewer may
  open the link on a phone first. This is a priority, not an afterthought.

## Responsive strategy

Desktop and mobile get intentionally different layouts, not a squished
shared one:

- **Desktop (≥1024px):** sources left, canonical schema right, horizontal
  connector/particle flow between them. The classic "convergence" reading.
- **Mobile/narrow (<1024px):** sources stacked above the canonical schema,
  vertical convergence (fields flow downward into the schema). Alternatively,
  if vertical connectors prove illegible, fall back to a step-based flow:
  swipeable source cards → tap "Normalize" → schema fills in with animated
  highlights + provenance rows, no long-distance connectors. Decide in phase 4
  based on what actually looks good; both are acceptable, a broken hybrid is not.
- Hover interactions (provenance) must all have tap equivalents — tap a
  normalized field to highlight/scroll-to its sources; tap again or tap-away
  to dismiss. No information may be hover-only.
- Test at 375px (iPhone SE/mini width), 390–430px (modern phones), 768px
  (tablet), 1280px+, and in-between; no horizontal overflow anywhere.
- Touch targets ≥44px; the form selector must work as well with thumbs as
  with a pointer.
- Layout measurement for animation anchors must re-run on viewport resize
  AND orientation change.

## Design system (based on Additive's product/site screenshots)

Reference screenshots live in the chat context; the look to loosely match:

- **Background:** near-black warm charcoal (`#1E1E1E`–`#242424` range), NOT
  Tailwind slate (slate's blue tint is a known AI tell). Use warm neutral grays.
- **Document cards:** off-white/paper (`#F0EFEA`-ish) cards on the dark bg —
  source forms should literally read as paper documents sitting on a dark
  dashboard, like Additive's marketing screenshots.
- **Typography:** serif display face for headings (their site uses an editorial
  serif — use something like "Newsreader", "Source Serif 4", or "Instrument
  Serif" from Google Fonts); a clean sans for UI body (NOT Inter — e.g.
  "Söhne-alike": use "Instrument Sans" or "General Sans"/"Geist" alternative);
  monospace for box numbers, dollar amounts, and JSON (courier-flavored mono
  suits the OCR/tax-doc vibe — e.g. "IBM Plex Mono" or "Fragment Mono").
- **Accent palette (semantic, from their screenshots):**
  - mustard/amber `~#E3C567` → transform-required mappings
  - teal/emerald `~#2FA37D` → direct 1:1 mappings
  - coral/red `~#E5737D` → collisions / edge cases / warnings
  - Use colored left-border ticks on field rows (this is authentically
    Additive's pattern — keep it even though it's a generic-AI cliché elsewhere).
- **Motion:** subtle, purposeful, 150–350ms; one hero animation (the merge).
  Respect `prefers-reduced-motion` (provide an instant non-animated fallback).
- **"Loose/artsy" allowance:** slight rotation/offset on document cards,
  hand-tuned asymmetric layout, editorial serif moments — restrained, not cute.

### AI-styling tells to actively avoid

- No indigo/violet/purple anywhere; no gradients as decoration (especially
  violet→pink / blue→purple heroes).
- No three-identical-feature-cards row; no perfectly symmetric icon+title+blurb grids.
- No Inter-only typography; must pair display serif + body sans + mono.
- No emoji as icons; minimal icon usage overall (prefer typographic labels).
- No glassmorphism, glow blobs, or `rounded-2xl shadow-md` on everything —
  use modest radii (4–8px) and restrained shadows.
- No default Tailwind palette colors for brand moments — define custom tokens
  in the Tailwind config; spacing on a consistent 4/8 scale.
- No `bg-slate-*` cool grays; warm neutrals only.

## Project phases (build in this order; each ends runnable)

1. **Scaffold + design tokens.** Vite/TS/Tailwind/Framer Motion, fonts, color
   tokens, base layout shell. Git repo initialized from the start.
2. **Data layer (the credibility core).** TypeScript types for source forms,
   canonical schema, and the mapping table (source field → target path +
   transform type + provenance). All 6 forms' data, verified against real
   forms. This is pure data + pure functions — testable without UI.
3. **Static UI.** Form selector, source document cards, target schema panel,
   hover/tap provenance — fully working with NO animation yet, responsive at
   all breakpoints from the start. The demo must already make its point
   statically, on a phone and on a desktop.
4. **Merge animation.** SVG connector layer, staged flow on "Normalize",
   transform badges, null/residual visual states. Anchor positions measured
   from live DOM; must survive resize, scroll, and orientation change.
   Separate desktop (horizontal) and mobile (vertical or step-based)
   treatments per the responsive strategy above.
5. **Edge-case showcase + copy.** The five hard cases discoverable via
   annotations/toggle; honest footer disclaimer; microcopy pass.
6. **Ship.** README, GitHub repo, Vercel deploy, cross-browser +
   reduced-motion QA, and a full responsive pass at 375 / 430 / 768 /
   1280 / 1920px.
   - README note: Helen wants the README written as a direct message TO the
     Additive team (application context), not a generic project README. Draft
     it with her before shipping — do not write it unilaterally.

## Post-review changes (Helen's design pass, Jul 8)

1. **Onboarding tour on load** — modal card sequence addressed directly to
   the Additive team, same warm/direct voice as her Lindy demo tour
   ("Welcome, Additive team, to my demo app!" energy): short cards, progress
   segments on top, Skip / Back / Next, spotlight the relevant panel per
   step, concrete "try this" finale.
2. **Mobile-aware tour** — on narrow viewports the tour includes a card
   acknowledging the demo is best on a wide screen; that card must NOT
   appear on desktop.
3. **Connectors always present** — the provenance web stays visible at all
   times once mappings exist; focus makes the relevant lines bolder rather
   than hiding the rest.
4. **Normalize gate rethought** — auto-normalize on load and on selection
   change; the sweep replays on change; the button becomes a "Replay"
   affordance instead of a required gate.

## Risk register (things that would make a reviewer bounce)

- **Wrong tax facts** — the fatal one. Mitigation: verify every line reference
  in phase 2 against the actual form PDFs; keep a `sources` comment next to
  each form definition noting what was checked. Remember the trap: on the
  1041 K-1, Box 1 = interest income and ordinary business income lives in
  Box 6–8 territory — verify, don't recall.
- **Broken animation anchors** — lines pointing at nothing after a resize,
  scroll, or panel reflow. Mitigation: measure anchors from refs on every
  layout change; test at 1280–1920 widths; have a graceful degraded state.
- **Unhandled UI states** — 0 forms selected, 1 form selected, re-normalizing,
  rapid toggling mid-animation. All must look intentional.
- **Instantly-reads-as-AI styling** — see tells list above.
- **Scope creep** — no FastAPI stretch goal, no extra forms, no dark/light
  toggle, nothing until the core is deployed and polished.
- **Responsive embarrassment** — mobile is first-class here. The risks:
  horizontal overflow, hover-only information, connector lines that break on
  orientation change, three stacked source cards forcing endless scrolling.
  Mitigation: distinct mobile layout (see responsive strategy), tap
  equivalents for all hover interactions, QA pass on real phone widths
  before calling any phase done.
- **Sloppy repo** — reviewers will read the code. Clean commits, typed data,
  no dead code, no leftover TODOs, no console.logs.

## Working conventions

- TypeScript strict mode; all domain data strongly typed.
- Mapping logic lives in pure functions under `src/lib/` — UI never hardcodes
  a mapping.
- Commit at the end of each phase minimum; messages describe the "why".
- Before claiming a phase done: run the dev server, check the browser, run
  `tsc --noEmit` and lints.
