# Assignment 10 — Audit and Fix Notes

## Changes applied

1. **JWT account-state enforcement**
   - Express now verifies the Better Auth JWT and then checks the authoritative MongoDB `user` record.
   - A deactivated account or a role changed after token issuance is denied, rather than relying only on potentially stale JWT claims.

2. **Correct API error handling**
   - Unexpected backend errors now return HTTP 500 instead of being mislabeled as HTTP 400.
   - Zod validation errors return HTTP 400.
   - Production responses hide unexpected internal error details.

3. **Operator assigned-request page**
   - `/operator/requests` is now a dedicated assigned-request list instead of re-exporting the Operator dashboard.
   - Added search by request number/customer name, status filter, sort order, and pagination.
   - The API scopes results to the authenticated Operator and returns customer names.
   - Dashboard request links now use the canonical `/operator/requests/[id]` route.

4. **Admin collection-request management**
   - Added search by request number or Customer name.
   - Added separate request-status and payment-status filters.
   - Added backend pagination and customer-name display.

5. **Public policy/contact footer**
   - Added Privacy Policy and Terms and Conditions pages.
   - Added footer links and optional public support email/phone configuration.
   - Added `NEXT_PUBLIC_SUPPORT_EMAIL` and `NEXT_PUBLIC_SUPPORT_PHONE` placeholders to `client/.env.example`. Real contact details were not invented.

6. **Credential hygiene**
   - Removed `client/.env.local` and `server/.env` from this fixed ZIP.
   - Kept the example environment files. Recreate local environment files from the examples and enter your own credentials.

## Checks performed

- Parsed 122 TypeScript/TSX source files with the installed TypeScript compiler's transpilation parser: **0 syntax diagnostics**.
- Reviewed the assignment requirements and the source structure.
- Attempted dependency installation and full type-check/build, but package installation did not complete in this environment. Therefore a full Next.js production build, Express type-check, database test, live Better Auth/JWT test, Cloudinary test, Gemini test, and SSLCommerz sandbox test are **not certified**.

## Before submission

1. Recreate `client/.env.local` from `client/.env.example`.
2. Recreate `server/.env` from `server/.env.example`.
3. Configure real MongoDB, Better Auth, Google OAuth, Cloudinary, Gemini, SSLCommerz sandbox, and internal API secret values.
4. Configure real support email and phone values if available.
5. Run `npm ci` in both `client` and `server`, then run:
   - Client: `npm run typecheck` and `npm run build`
   - Server: `npm run typecheck` and `npm run build`
6. Run the complete workflow using seeded test accounts: Customer request → Admin approval/assignment → Operator scheduling/collection → Customer payment → Operator recycling → completion.
7. Rotate any real credentials that were present in the originally uploaded ZIP, because that archive included runtime environment files.
