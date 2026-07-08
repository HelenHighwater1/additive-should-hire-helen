# Hey, Additive team.

## Why I built this

Everyone assumes the hard part of what you do is reading the PDF. Spending time with your product convinced me the deeper systems problem is normalization: a 1065, an 1120-S, a 1041, and sixty-five state variants all disagree about box numbers, terminology, and even what "Box 1" means — and it all has to collapse into one clean, versioned schema that downstream software can trust. So instead of telling you I understood that, I built something that shows it.

## What it does

The left side is a stack of source K-1s with real 2024 line references — federal partnership, S corp, and trust forms, plus the CA, NY, and IL state equivalents. The right side is one canonical schema. Pick up to three forms and watch their fields converge: direct mappings, transforms, state fan-outs, and footnotes each flow visibly into their slot, and hovering any normalized field traces it back to the exact source form and line, because auditability is the whole game.

The five "hard cases" buttons are the part I care about most: Box 1 meaning ordinary business income on a 1065 but interest income on a 1041, Section 199A living at three different addresses across three forms, guaranteed payments as a structural null rather than a missing value, one federal number fanning out to California's (federal, adjustment, CA-law) triple, and footnotes as first-class linked data.

## Honest notes

I used AI to build this demo, and I want to be upfront about that — it's how I work, and given what you build, I suspect it's how you work too. The judgment calls were mine: the thesis, what to cut, which edge cases earn their place, and checking the tax facts. The dollar amounts are fictional but internally consistent; the line references are not fictional, and I verified every one against the 2024 IRS, FTB, NYS, and IDOR instructions, because a wrong box number in front of this audience would undo the whole point. I'm also not a tax practitioner — if I've still gotten a detail wrong somewhere, I'd genuinely like to hear about it.

There are no LLM API calls in the demo itself, and that was a deliberate scope decision, not an oversight: extraction is assumed, this visualizes the layer after it, and faking an LLM would have cost speed and honesty without adding insight.

It's built with React, TypeScript, Vite, Tailwind, and Framer Motion, with all data hardcoded and every mapping flowing through one pure `normalize()` function.

## Where I'd take it next

Extraction confidence. I'd simulate an extraction API response with a per-field confidence score, then show a simple decision flow on top of the normalizer: high-confidence fields auto-flow into the schema, low-confidence fields get flagged and routed for human or agent review. That mirrors both your own model — 99% accuracy, a human reviews the rest — and the direction Thomson Reuters is pushing with CoCounsel-style agentic, human-in-the-loop workflows.

## Run it locally

```bash
npm install
npm run dev
```

---

[Check out my portfolio](https://heyimhelen.com) | [LinkedIn](https://www.linkedin.com/in/helen-highwater-96981532/)

*Concept demo inspired by the normalization problem in pass-through tax document processing. Not affiliated with Additive or Thomson Reuters.*
