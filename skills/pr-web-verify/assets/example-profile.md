# Web verify profile

A filled-in example for a fictional pnpm monorepo with one Next.js app and a shared UI package.

## Apps

| App path prefix | `<PORT>` | Start command (from the checkout under test) | Gallery for components | Sign-in | Browser |
| --------------- | -------- | -------------------------------------------- | ---------------------- | ------- | ------- |
| `apps/shop/`    | 3000     | `pnpm --filter shop dev`                     | `/showcase/<component>` (dev only) | email + password, only under `app/(account)/` | playwright-cli |
| `apps/admin/`   | 3001     | `pnpm --filter admin dev`                    | Storybook on 6006      | Google OAuth on every page except `/login`; the user's own browser only | the user's own browser |

Shared UI packages and the gallery that renders them:

- `packages/ui/` -> Storybook on 6006 (`pnpm --filter ui storybook`), story ids `ui-<component>--<state>`

## Capture settings

- Locale cookie: `NEXT_LOCALE` (values en, de; default de)
- Theme: localStorage key `theme` (light, dark; default light)
- Viewports the app serves: desktop and mobile
- Gallery needs: `NEXT_PUBLIC_SHOW_GALLERY=true` in `apps/shop/.env.development.local` and a restart

## Paths

- Evidence dir (gitignored): `screenshots`
- Session state dir (gitignored, holds live tokens): `e2e/.auth`
- Recipes dir: `e2e/recipes`
- Existing e2e specs: `e2e/specs/**/*.spec.ts`

## Never do

- shop: never click "Place order" or "Pay" on a signed-in session; stub `**/api/checkout` instead.
- admin: never approve, refund or edit a customer.

## Notes

- A logged-out visit to `app/(account)/**` redirects to `/login?next=...`.
- `next dev` rewrites `apps/shop/next-env.d.ts`; restore it with `git checkout` after the run.
