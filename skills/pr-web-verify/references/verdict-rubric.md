# Verdict rubric - is this web PR browser-verifiable?

A PR is **browser-verifiable** when a person using the app would see or do something different after it merges. Decide from the changed files, then read the diff of the borderline ones.

## By path

Paths are written for a Next.js App Router app; map them to your framework's equivalents (`pages/`, `src/routes/`, `+page.svelte`, Vue SFCs).

| Changed path                                                                              | Verdict                      | Default class                                                 |
| ----------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------- |
| route files: `page.tsx`, `layout.tsx`, `error.tsx`, `not-found.tsx`, `loading.tsx`         | verifiable                   | static-visual                                                 |
| components and feature modules (`*.tsx`, `*.vue`, `*.svelte`) that render UI               | verifiable                   | static-visual; temporal for animation, drag, caret, streaming; journey for a multi-step flow |
| locale files (copy shown on a page)                                                       | verifiable                   | static-visual, in the locale that changed                     |
| styles, design tokens, Tailwind config, `public/` images and fonts                        | verifiable                   | static-visual                                                 |
| a shared UI package component                                                             | verifiable in its gallery    | static-visual                                                 |
| a token or primitive every page renders                                                   | verifiable, sweep            | static-visual (a visual-regression suite if the repo has one) |
| the component gallery itself (Storybook stories, a `/showcase` route)                     | verifiable in the gallery    | static-visual                                                 |
| hooks/stores whose output decides a visible state (empty, error, loading, retry)          | verifiable - read the diff   | static-visual                                                 |
| middleware, framework config redirects/rewrites                                           | verifiable - read the diff   | static-visual (the URL and page you land on)                  |
| API clients, sockets, utils and helpers with no visible branch                            | not verifiable               | structural-runtime                                            |
| server route handlers (`app/api/**`, `pages/api/**`)                                      | not verifiable               | structural-runtime                                            |
| analytics and monitoring calls, instrumentation, source-map upload                        | not verifiable               | structural-runtime                                            |
| types only, tests only, scripts, CI, lint/format config, docs, dependency bumps           | not verifiable               | structural-runtime                                            |
| perf-only changes (fewer renders, fewer requests, lazier parsing)                         | not verifiable by screenshot | structural-runtime (a perf trace or benchmark)                |
| `public/.well-known/**`, headers, SEO metadata                                            | not verifiable by screenshot | structural-runtime (`curl` the served file or header)         |

A PR that mixes both kinds is verifiable; the non-visual part still gets its `structural-runtime` line in the PR.

## Borderline cases

- **A hook changes, the page file does not.** Verifiable if the hook's return feeds a branch in the page (`error`, `isLoading`, an empty list). Force the branch with `pw route`.
- **A component used on a protected page.** Verify it in the gallery if it has a story or section there; go to the protected page only for the parts the gallery cannot render (real layout around it, a container's data).
- **Telemetry next to a visible change.** Verify the visible change in the browser; prove the telemetry with the PR's unit test assertions.
- **Socket-driven UI** (live feeds, tickers, notifications). A screenshot shows one frame. Use the `temporal` class and a video, or say the timing is unproven.
- **A copy change behind a feature flag.** Verifiable only if you can flip the flag locally. Say how in the recipe.
- **A value encoded in an image** (a QR code, a chart). The screenshot proves it renders, not what it encodes. Name the test that asserts the value.

## Screenshot or video

Decide per scenario. The question is whether one still, read on its own, proves the claim.

| The scenario is...                                                                                 | Evidence                        |
| -------------------------------------------------------------------------------------------------- | ------------------------------- |
| a state a page can sit in (loaded, empty, error, a restyled component)                             | screenshot (`static-visual`)    |
| timing or motion on one page (an animation, a caret, a skeleton that flashes, a ticking value)     | video (`temporal`)              |
| a walk: three or more pages or steps before the result, a multi-step form, a redirect chain        | video (`journey`)               |
| a change in how one page leads to the next (navigation, back behaviour, a modal handing to a page) | video (`journey`)               |
| something that shows only in passing (a toast, an auto-dismissed banner, a live update)            | video (`journey` or `temporal`) |

You picked the wrong one when you need four or more stills in order to tell the story, the caption has to explain what happened between two stills, or the before and after stills look the same while the behaviour differs. Each of those is a video. The other way round, a video of a page that never changes is a screenshot. A journey video replaces the row of stills for that scenario; do not capture both.

## Scenarios

List one scenario per visible state the PR touches, not per file. Typical sets:

- data pages: loaded, empty, failed to load, retry succeeds
- forms: valid input, validation error, server error (stubbed, never a real submit)
- flows: one journey video from the first page to the success page; a still only for a step whose own layout the PR changes
- responsive changes: the same state at desktop 1440x900 and mobile 390x844 (tablet 768x1024 if the app blocks phones)
- theme or token changes: the same state in light and dark

## Finding the entry point

1. **Gallery.** The profile names the gallery (Storybook, a `/showcase` route, a preview app). Find the story or section for the changed component and the state the PR touches.
2. **Route from the file path.** For file-system routers, strip the app dir, drop route-group segments like `(marketing)`, keep dynamic segments and fill them with a real value: `app/(shop)/products/[id]/page.tsx` -> `/products/42`.
3. **Auth from the file path.** The profile says which segments or middleware matchers need a session. An unauthenticated visit to a protected page usually redirects, so a page whose final URL is not the one you asked for was not verified.
4. **Modals.** A changed component may render only inside a dialog opened from a page. Find the opener with `rg -l "<ComponentName>" src` and name the page plus the button that opens it.
5. **Existing e2e specs.** If the repo already has Playwright or Cypress specs walking the same surface, read the matching spec for its routes, stubs and selectors before driving the page by hand.

## Apps behind a strict sign-in

When every page needs an OAuth sign-in a fresh browser cannot complete (the profile says so), a component change is verified in the gallery instead. A page whose only visible change is a write action (an approve flow, a deploy button) is verified up to the confirm dialog, never past it.
