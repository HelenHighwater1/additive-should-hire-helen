# Hey, Additive team.
Check out this [demo](https://additive-should-hire-helen.vercel.app/) I made for you !
<a href="https://additive-should-hire-helen.vercel.app/">
  <img src="public/additive-screenshot.png" alt="K-1 Schema Normalizer demo — source K-1 forms on the left converging into one canonical schema on the right" width="720" />
</a>

## Why I built this

I wanted to make you guys a demo to just show my interest.  I chose schema to be the main point of this because I think that is probably a really important aspect of your work, and it is likely you already have a tool like this.  

## What it does

The left side is a stack of source K-1s with real 2024 line references - federal partnership, S corp, and trust forms, plus the CA, NY, and IL state equivalents. The right side is one canonical schema. Pick up to three forms and watch their fields converge: direct mappings, transforms, state fan-outs, and footnotes each flow visibly into their slot, and hovering any normalized field traces it back to the exact source form and line, because auditability is the whole game.

The five "hard cases" buttons are the part I care about most: Box 1 meaning ordinary business income on a 1065 but interest income on a 1041, Section 199A living at three different addresses across three forms, guaranteed payments as a structural null rather than a missing value, one federal number fanning out to California's (federal, adjustment, CA-law) triple, and footnotes as first-class linked data.

## Some notes

I obviously used AI to build this demo (given I started this project shortly after my 9:18am email, and I'm getting ready to host this on Vercel at noon). I'm also not a tax practitioner - if I've still gotten a detail wrong somewhere, I'd genuinely like to hear about it. I made this because:

1- I love engaging in new challenges, and just applying to jobs all day sucks (see my [blog](https://www.anyway-i-shipped-it.com) for more details)

2- I love learning new things, and diving into a problem is the best way to do that

3- I am really interested in you guys, and I wanted to stand out a bit if possible

A note on AI - I don't know your stance, but I assume you are pro. My last job as a SWE was before the AI boom, so I can absolutely code on my own and understand code in review, but I am doing what I can to keep up on the methods and uses of modern AI as it's changing rapidly.

## Where I'd take it next

Extraction confidence. I'd simulate an extraction API response with a per-field confidence score, then show a simple decision flow on top of the normalizer: high-confidence fields auto-flow into the schema, low-confidence fields get flagged and routed for human or agent review. I think this is probably a tool you use in your product - so I would want to demonstrate it. Not to mention, it would be great experience just on a personal level to think more deeply about confidence thresholds for a human-in-the-loop process with something as serious and cumbersome as taxes.

## Run it locally

```bash
npm install
npm run dev
```

---

[Check out my portfolio](https://heyimhelen.com) | [LinkedIn](https://www.linkedin.com/in/helen-highwater-96981532/)

*Concept demo inspired by the normalization problem in pass-through tax document processing. Not affiliated with Additive or Thomson Reuters.*
