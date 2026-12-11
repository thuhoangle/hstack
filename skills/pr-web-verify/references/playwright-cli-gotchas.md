# playwright-cli gotchas

Checked against `@playwright/cli` 0.1.23 (0.1.25's `video-start`, `video-stop`, `run-code` and network commands match). Run `npx -y @playwright/cli@0.1.23 <command> --help` when a flag here does not match. Older playwright-cli docs pass the file name to `video-stop` and list a `network` command; neither exists in 0.1.23 or 0.1.25.

## Video

- `video-start <file> --size 1440x900`. Without `--size` the video is shrunk to fit 800x800. `video-stop` takes no argument. `--cursor` draws a moving pointer and paces actions by 800 ms, which helps a reviewer follow a journey.
- The output is WebM. Convert to H.264 `.mp4` before upload (SKILL.md Step 4, "Recording"); iOS Safari does not play WebM.
- `FFmpeg is not installed` on `video-start`: `install-browser ffmpeg`, then `close` and reopen, since the failed start leaves the session saying a recording has already started.

## The package name

`npx playwright-cli` installs a deprecated package of the same name. The CLI lives in `@playwright/cli`, which still installs a `playwright-cli` binary. Call it through the `pw` function from Step 3 so every call uses the pinned package and the same `-s=verify-<PR#>` session.

## Where files land

- Snapshots go to `.playwright-cli/page-<timestamp>.yml` in the working directory. Run from `<OUT>` (under the gitignored evidence dir); a call from the repo root leaves an untracked folder unless the repo ignores `.playwright-cli/`.
- `screenshot --filename` and `video-start <file>` take the path you give. Pass absolute paths.
- `state-save` writes cookies and localStorage, including any access token the app keeps there. Save it in a gitignored folder away from the evidence dir (which is easier to share by accident), and never commit it.

## Locale and theme

- Set the locale cookie the profile names, then `pw reload`, and check the page language in the snapshot before the first capture. A `?lang=` query param often works only on some routes.
- With `next-themes` and similar libraries the theme lives in a localStorage key (`theme` by default): `pw localstorage-set theme dark`, then `pw reload`. `set-color-scheme` only changes the system preference, which the app ignores once a theme is stored.
- A gallery may have its own theme toggle. Use it or the localStorage key, the same way for before and after.

## Selectors

- Refs (`e12`) come from the latest snapshot and change after every navigation or re-render. Snapshot, then click in the next call.
- `pw find "<text>"` searches the snapshot and is faster than reading the whole `.yml` on a long page.
- On a gallery page, scope a screenshot to one state with a section selector, e.g. `pw screenshot '[data-section="sizes"]' --filename=...`.

## Network

- `pw route <pattern> --status=<n> --body=<json> --content-type=application/json` answers in the browser; the request never reaches the API. `pw route-list` shows what is active, `pw unroute` clears it.
- `pw requests` lists what the page sent; `pw request <n>` shows the answer. Use it to prove a stub fired.
- Routes only cover browser requests. A server component's or SSR loader's fetch runs on the server and ignores them; force that state with a local source stub instead.
- A client that refreshes tokens on 401 can sign the session out when a stub answers 401. Stub a 500 or a 4xx other than 401 for error states.

## Before/after on one server

- The dev server rebuilds when the Step 4 swap writes the files. Wait for the rebuild in its output before `pw reload`; a snapshot cannot show a CSS-only difference.
- Fast refresh can keep client store state (Zustand, Redux, SWR or React Query cache) across the swap. Reload the page after each swap, and clear localStorage keys the change reads if the base and PR store different shapes.
- A changed framework config, middleware, env var or dependency is not picked up by fast refresh. That needs a server restart, which is the user's call when they started the server.

## Sessions

- `pw list` shows live sessions; a stale `verify-<PR#>` from an earlier run keeps its old cookies. `pw close` it, or `pw delete-data` for a clean profile.
- `--headed` is needed only when the user has to sign in or wants to watch. Headless capture gives the same pixels.
- `pw close` at the end. A headed session has no idle timeout and stays open.
