---
title: Rate-limit the sign-in endpoint
subtitle: Example page. Every block pr-artifact renders, with made-up data.
date: 2026-01-15
tags: [EXAMPLE-123, api, example]
footer: Example data only. Built with pr-artifact; the page has no scripts.
---

```stats
p95 latency | 41 ms | +2 ms | bad
blocked bursts | 1,204 | last 24 h on staging | good
new config keys | 2
tests | 18 | all pass | good
```

## Why

Scripted sign-in attempts reach the password check without any limit. [EXAMPLE-123](https://example.com/issues/123) asks for a per-IP and per-account limit before the next audit.

## What changed

Each sign-in request now passes a token bucket before the password check.

<figure>
<svg viewBox="0 0 520 130" role="img" aria-label="Request goes through the rate limiter, then to the password check or a 429 response.">
<defs><marker id="h" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path class="head" d="M0 0L8 4L0 8z"/></marker></defs>
<rect class="box" x="1" y="30" width="130" height="60" rx="8"/>
<text class="title" x="14" y="56">Sign-in request</text>
<text class="mono" x="14" y="74">POST /session</text>
<path class="line" d="M132 60H170" marker-end="url(#h)"/>
<rect class="box" x="174" y="30" width="150" height="60" rx="8"/>
<text class="title" x="188" y="56">Token bucket</text>
<text class="sub" x="188" y="74">per IP and per account</text>
<path class="line" d="M325 60C350 60 350 22 384 22" marker-end="url(#h)"/>
<path class="line" d="M325 60C350 60 350 98 384 98" marker-end="url(#h)"/>
<rect class="s4" x="388" y="8" width="128" height="28" rx="6"/><text class="s4" x="400" y="26">password check</text>
<rect class="s2" x="388" y="84" width="128" height="28" rx="6"/><text class="s2" x="400" y="102">429 + Retry-After</text>
</svg>
<figcaption>A request that finds the bucket empty never reaches the password check.</figcaption>
</figure>

::: {.steps}
1. The handler reads the client IP and the submitted account name.
2. Both buckets must have a token; each refills at 5 per minute.
3. An empty bucket returns `429` with `Retry-After` in seconds.
:::

| Bucket | Share of blocked requests | Blocked | Limit |
|---|---|---:|---:|
| per IP | [72]{.bar .s2} | 867 | 5/min |
| per account | [28]{.bar .s3} | 337 | 5/min |

::: {.cards}
- **Config** Two keys, `signin.ip_rate` and `signin.account_rate`, default `5/min`.
- **Metrics** `signin_rate_limited_total` with a `bucket` label.
- **Logs** One warning per blocked burst, never per request.
:::

## How it was tested

- [x] Unit tests for refill and burst edges [18 pass]{.badge .good}
- [x] Load test on staging: 50 req/s from one IP, 46 of 50 blocked after the first second
- [x] `--dry-run` mode logs decisions without blocking
- [ ] After deploy: the blocked-request dashboard shows both buckets

## Risk

> [!WARNING] Shared IPs
> Offices behind one NAT share a per-IP bucket. The per-IP limit may need raising for them.

> [!NOTE]
> The account bucket keys on the submitted name, so a typo'd name gets its own bucket.

- **Look first at** the refill math in the bucket: an off-by-one there blocks real users.

<details>
<summary>Raw load-test output</summary>

```
requests: 3000  blocked: 2760  passed: 240  p95: 41ms
```

</details>

## Open questions

- Should blocked attempts count toward the account lockout?
