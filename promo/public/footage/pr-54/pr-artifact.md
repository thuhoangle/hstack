---
title: Discover results read like a ledger
subtitle: "PR #54 · fix(web): second UI audit, ledger rows, logical layout and error recovery"
tags: [web, ui-audit, discover]
footer: Built from the diff between 17cfaa7 (base) and 455e4ba (head).
---

## Why

A /discover result row showed only a name and a brand, so a reader could not tell why a perfume ranked where it did, or what a "less woody" tweak had done to it. Nine screens also ended in a raw error with no way out.

## What changed

```stats
Error states with a way out | 9 | each now ends in "try again" | good
Files changed | 24 | +131 / -77 |
Refresh fade | 150 ms | was 300 ms, runs on every filter change |
```

::: {.cards}
- **Ledger rows on /discover** Each row shows its rank, name, brand, top accords, adjust labels ("no woody", "still woody") and match %. On phones the row wraps instead of truncating, and each label stays on one line.
- **Error recovery** A new `ErrorDetail` shows the error and a "try again" button that reloads the page. Nine error states use it.
- **Logical layout** Physical Tailwind classes became logical (`ms-`, `pe-`, `text-start`, `border-s`). Left-to-right rendering does not change. Map and system-tile coordinates stay physical.
- **Quieter inputs** The shadcn `Input` drops `shadow-xs`, since the design rules out shadows.
:::

<figure>
<svg viewBox="0 0 520 150" role="img" aria-label="Before row versus after row">
  <rect class="box" x="10" y="20" width="500" height="44" rx="6"/>
  <text class="sub" x="22" y="38">before</text>
  <text class="title" x="22" y="55">Tam Dao</text>
  <text class="mono" x="330" y="55">DIPTYQUE · EDP · 2010</text>
  <rect class="box s1" x="10" y="86" width="500" height="44" rx="6"/>
  <text class="sub s1" x="22" y="104">after</text>
  <text class="mono" x="22" y="121">1</text>
  <text class="title" x="40" y="121">Tam Dao</text>
  <text class="mono" x="170" y="121">DIPTYQUE · WOODY, CREAMY</text>
  <text class="mono s1" x="468" y="121">43%</text>
</svg>
<figcaption>The same result before and after: the ledger row adds rank, top accords and match %.</figcaption>
</figure>

## How it was tested

- [x] Recorded the journey Aventus → "like this, but…" → /discover → "less woody" on base and head, desktop 1440x900 and iPhone 13, against the e2e mock backend. Both runs passed; the videos are in the PR description.
- [x] Read the frames back: base rows show name and brand only, head rows show rank, accords, labels and match %.
- [x] `e2e/flows/profile.spec.ts` now checks that a failed profile request shows "try again".
- [x] Reported in the PR description: typecheck clean, unit tests domain 220 / api 80 / web 119, e2e 116/116.

> [!NOTE]
> The recordings use fixture data, so they say nothing about ranking quality on the real corpus or about browsers other than Chromium.

## Risk

- **"try again" reloads the whole page**, not only the failed query. Someone who typed into a form on that page loses the input.
- **Logical classes** render the same left-to-right; a wrong swap would show only in a right-to-left layout, which no test renders.
- **Look first at** `apps/web/src/screens/discover.tsx`: the ledger grid holds four columns on desktop and folds the detail line under the name on phones.
