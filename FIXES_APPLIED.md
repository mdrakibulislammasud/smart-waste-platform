# Assignment 10 — Audit and Fix Notes

## Changes Applied

1. **JWT Account-State Enforcement**
   - Backend verifies the Better Auth JWT.
   - Checks the authoritative MongoDB user record.
   - Rejects deactivated accounts and outdated role claims.

2. **API Error Handling**
   - Unexpected backend errors return HTTP 500.
   - Zod validation errors return HTTP 400.
   - Production responses hide internal error details.

3. **Operator Assigned Requests**
   - Dedicated assigned-request page.
   - Search, status filtering, sorting and pagination.
   - API scopes results to the authenticated operator.
   - Dashboard links use canonical request routes.

4. **Admin Collection Request Management**
   - Search by request number or customer name.
   - Request-status and payment-status filters.
   - Backend pagination and customer-name display.

5. **Public Pages and Contact Information**
   - Added Privacy Policy and Terms and Conditions pages.
   - Added footer links.
   - Added optional support email and phone environment variables.

6. **Bangladesh Location Support**
   - Added reusable Bangladesh location fields.
   - Added a server script for Bangladesh area data.

7. **Credential Hygiene**
   - Runtime environment files were removed from the supplied fixed ZIP.
   - Example environment files are retained.
   - Real credentials must remain in local environment files and must not be committed.

## Local Validation Results

The following checks were run in the local working project:

| Check | Result |
|---|---|
| Client TypeScript typecheck | Passed |
| Client ESLint | Passed with warnings |
| Client production build | Passed |
| Server TypeScript typecheck | Passed |
| Server production build | Passed |
| Git diff whitespace check | Passed; line-ending warnings only |

## Remaining Verification

The following integrations and workflows have not been independently certified through live end-to-end testing:

- MongoDB runtime connectivity
- Better Auth and JWT authentication workflows
- Google OAuth
- Cloudinary uploads
- Gemini integration
- SSLCommerz sandbox payment
- Complete customer-to-admin-to-operator collection workflow

## Before Submission

1. Recreate local environment files from the example files if needed.
2. Configure valid credentials for all required services.
3. Run `npm ci` in both client and server to verify clean lockfile installation.
4. Test the application using seeded test accounts.
5. Verify the complete collection and payment workflow.
6. Rotate any real credentials that were present in the originally supplied ZIP.
