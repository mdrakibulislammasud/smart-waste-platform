

# Engineering Change Log

**Project:** EcoCollect — Smart Waste Collection & Recycling Platform
**Document:** Source Code Fixes and Engineering Improvements

## 1. Overview

This document records the engineering changes, bug fixes, security improvements, workflow corrections, and frontend refinements implemented across the EcoCollect application.

The changes focus on improving application reliability, authentication, authorization, request lifecycle integrity, payment processing, data consistency, media handling, analytics, and user experience while preserving the existing project architecture.

---

## 2. Authentication and Authorization

### 2.1 JWT Authentication

- Integrated backend JWT verification with Better Auth.
- Added JWKS-based token verification.
- Validated token issuer and audience.
- Retrieved the authenticated user's current database record after token verification.
- Used the current database role and account activation status instead of relying solely on token claims.
- Added appropriate handling when the user database is unavailable.
- Prevented inactive or unavailable user accounts from accessing protected resources.

### 2.2 Role-Based Access Control

- Applied role-specific middleware to protected Admin, Operator, and Customer routes.
- Restricted customer request access to the authenticated customer.
- Restricted operator request operations to the authenticated operator.
- Protected payment, profile, analytics, notification, and other role-sensitive endpoints.
- Improved unauthorized and forbidden response handling.

### 2.3 Better Auth Registration and OAuth

- Added server-side phone number validation for email registration.
- Kept phone number optional at the authentication provider level to support Google OAuth accounts without a phone number.
- Added a Next.js API route wrapper for registration validation without replacing the existing Better Auth authentication flow.
- Corrected the Google OAuth callback route to `/auth/redirect`.
- Improved authenticated-user redirection from sign-in and sign-up pages.

---

## 3. Request Lifecycle and Data Integrity

### 3.1 Request Status Management

Standardized request lifecycle handling around the following statuses:

- `REQUESTED`
- `APPROVED`
- `REJECTED`
- `SCHEDULED`
- `COLLECTED`
- `AWAITING_PAYMENT`
- `PAID`
- `COMPLETED`
- `CANCELLED`

Implemented and maintained the permitted lifecycle transitions:

| Current Status | Permitted Next Status |
|---|---|
| REQUESTED | APPROVED, REJECTED, CANCELLED |
| APPROVED | SCHEDULED, REJECTED, CANCELLED |
| REJECTED | None |
| SCHEDULED | COLLECTED, REJECTED, CANCELLED |
| COLLECTED | AWAITING_PAYMENT |
| AWAITING_PAYMENT | PAID |
| PAID | COMPLETED |
| COMPLETED | None |
| CANCELLED | None |

### 3.2 Concurrent Request Updates

- Added conditional database updates for request lifecycle operations.
- Used the previously observed request status when applying state transitions.
- Prevented stale requests from overwriting newer database changes.
- Returned HTTP `409 Conflict` when a concurrent update makes the requested transition invalid.
- Added assignment-aware conditions to scheduling, collection, and completion operations.
- Improved customer cancellation and Admin approval, rejection, and cancellation operations to protect against stale assignment data.
- Corrected the Admin approval update sequence so the previous operator assignment is captured before applying a new assignment.

### 3.3 Operator Assignment

- Improved operator assignment and reassignment handling.
- Added conditional updates based on the request's previous status and operator assignment.
- Reduced the risk of concurrent reassignment overwriting a newer assignment.
- Ensured operator-side operations remain scoped to the authenticated operator.

### 3.4 Collection Proof

- Restricted collection proof submission to requests in the `SCHEDULED` state.
- Added image validation before accepting proof image URLs.
- Improved collection and completion workflow consistency.

---

## 4. Admin and Operator Management

### 4.1 Operator Account Creation

- Improved operator account creation validation.
- Required full name, email, phone number, and temporary password.
- Added phone number validation.
- Enforced temporary password length between 12 and 128 characters.
- Displayed the temporary password only once after successful account creation.
- Avoided storing the temporary password as plaintext in application-managed records.

### 4.2 Operator Details

Added the Admin endpoint:

`GET /api/admin/operators/:id/details`

The operator details workflow provides information including:

- Operator profile and account status.
- Assigned collection requests.
- Request status breakdown.
- Total collected waste weight.
- Total recycled waste weight.
- Paid collection value.

### 4.3 Account and Resource Management

- Excluded deactivated accounts from active account analytics.
- Improved server-side validation for category, area, recycling center, and operator management.
- Enforced deletion and deactivation restrictions where related records could be affected.
- Prevented deletion of requests that have collection or payment records.

---

## 5. Customer and Service-Area Management

- Removed automatic selection of the first available service area.
- Required customers to explicitly select an active service area.
- Added server-side validation for the relationship between the selected area and district.
- Improved request creation validation.
- Updated request details to display recycling information, collection status, and total actual waste weight.
- Improved customer request and payment workflow consistency.

---

## 6. Collection Fees and Payment Processing

### 6.1 Collection Fee Calculation

Standardized final collection fee calculation around actual collected weight and the saved unit price.

**Calculation:**

`Final Fee = Σ (Actual Weight × Saved Unit Price)`

- Kept fee calculation on the backend.
- Used integer paisa values for monetary calculations.
- Used the saved unit price associated with the request.
- Avoided relying on client-submitted fee values.
- Improved validation of final collection fees.

### 6.2 Payment Status Management

Standardized payment statuses:

- `UNPAID`
- `PENDING`
- `PAID`
- `FAILED`

Payment transaction statuses:

- `PENDING`
- `PAID`
- `FAILED`
- `CANCELLED`

### 6.3 SSLCommerz Callback Handling

- Improved success, failure, cancellation, and IPN callback handling.
- Added conditional updates for pending payment transactions.
- Prevented duplicate callbacks from repeatedly changing completed payment states.
- Updated request payment status only when the corresponding conditional transaction update succeeds.
- Restricted high-risk validation metadata updates to pending transactions.
- Improved handling of duplicate payment attempts.
- Added merchant `store_id` validation against configured gateway credentials.
- Avoided treating an unconfirmed zero-value payment as successfully paid.
- Added validation for payment amounts that do not satisfy the configured gateway minimum.

### 6.4 Payment Integrity

- Kept payment transaction updates conditional on their current state.
- Improved consistency between payment transaction status and request payment status.
- Reduced the risk of duplicate or stale payment callbacks changing the final payment state.

---

## 7. Media Upload and Cloudinary Security

### 7.1 Image Validation

- Added HTTPS validation for image URLs.
- Restricted accepted image URLs to the configured Cloudinary account and expected image resource paths.
- Applied validation to customer request item images and operator collection proof images.

### 7.2 Upload Restrictions

- Limited uploads to one file per request.
- Enforced a maximum file size of 5 MB.
- Restricted accepted formats to JPG, PNG, and WebP.
- Added file signature validation to verify actual image content instead of trusting file extensions or MIME declarations.

### 7.3 Avatar Upload Handling

- Improved profile avatar upload handling.
- Added cleanup handling when an uploaded image cannot be associated with an existing user record.
- Improved profile update and session refresh behavior.

---

## 8. Notifications and Analytics

### 8.1 Notification Reliability

- Ensured request status changes are persisted before notification delivery is attempted.
- Treated notification delivery as a best-effort operation.
- Logged notification failures without incorrectly reporting an already-persisted request update as failed.
- Improved notification handling during reassignment and related request workflows.

### 8.2 Analytics Accuracy

- Corrected monthly request attribution to use `createdAt`.
- Corrected collected waste weight attribution to use `schedule.collectedAt`.
- Preserved the existing monthly response structure:
  - `month`
  - `requests`
  - `collectedKg`
- Improved consistency between backend analytics responses and frontend dashboard consumers.
- Excluded deactivated accounts from active account metrics.

### 8.3 Dashboard Data Handling

- Added dashboard skeleton loading states.
- Avoided displaying misleading zero values when analytics data has not loaded successfully.
- Added retry handling for initial analytics failures.
- Preserved previously loaded data when a later refresh fails.
- Added inline error feedback for refresh failures.
- Improved manual refresh loading behavior.

---

## 9. Frontend and User Experience Improvements

### 9.1 Public Website

- Improved homepage layout and section organization.
- Refined the hero section, waste categories, service information, process explanation, recycling awareness content, and call-to-action sections.
- Improved category card interaction and keyboard accessibility.
- Corrected branding and removed unnecessary decorative labels.
- Improved image rendering in fixed-height containers.
- Corrected malformed punctuation and text encoding issues.

### 9.2 Dashboard Interfaces

- Improved Admin, Customer, and Operator dashboard layouts.
- Standardized dashboard labels and chart naming.
- Added skeleton loading states without duplicating existing dashboard hero placeholders.
- Improved analytics error and retry states.
- Added an Operator collected-waste chart.
- Improved request details and collection summaries.

### 9.3 Admin Navigation

- Centralized the Admin dashboard layout.
- Improved consistency across Admin navigation and management pages.
- Organized access to categories, service areas, operators, requests, and recycling centers.

### 9.4 Authentication Experience

- Improved authenticated-user redirection.
- Corrected the Google OAuth redirect flow.
- Improved sign-in and sign-up navigation behavior.
- Refined unauthorized and forbidden page handling.

### 9.5 Responsive Behavior

- Improved mobile navigation behavior.
- Added scroll reset on route changes while preserving in-page anchor navigation.
- Improved dialog scrolling and close-button visibility.
- Refined responsive dashboard and public page layouts.

---

## 10. Configuration and Deployment Hardening

- Normalized API base URL handling to avoid trailing-slash inconsistencies.
- Added diagnostics for missing or mismatched `INTERNAL_API_SECRET` configuration.
- Improved Cloudinary configuration validation.
- Replaced hardcoded footer contact and social information with environment-based configuration.
- Displayed social links only when valid HTTPS URLs are configured.
- Kept the internal design-system showcase restricted to development mode; the page returns a not-found response outside development.
- Kept environment-specific values outside committed application source.
- Retained `.env.example` as the configuration reference.

---

## 11. Local Verification

The following checks were reported as successful in the local development environment.

### Client

```bash
npm ci
npm run typecheck
npm run lint
npm run build
```

### Server

```bash
npm ci
npm run typecheck
npm run build
```

### Runtime

Local runtime smoke tests were also reported as successful.

These results represent local development verification. They should not be interpreted as confirmation that every external service or production integration has been tested.

---

## 12. Remaining Validation Considerations

The following areas should be verified in the target deployment environment:

- Better Auth JWT verification with production authentication configuration.
- Google OAuth callback behavior using the deployed callback URL.
- MongoDB connectivity and database availability.
- SSLCommerz sandbox and production callback behavior.
- Payment validation against actual gateway responses.
- Cloudinary upload and URL validation using deployed credentials.
- Gemini API availability and error handling.
- Notification delivery through configured services.
- Production environment variables and internal API secret consistency.
- Concurrent request and payment operations under realistic load.

Any production validation should use the actual deployment configuration and appropriate test credentials.

---

## 13. Engineering Summary

The changes documented here improve the reliability and maintainability of EcoCollect across its main application workflows.

The primary engineering focus areas are:

- Authentication and role-based authorization.
- Request lifecycle integrity and concurrency protection.
- Operator assignment and collection workflows.
- Accurate fee calculation and payment state management.
- Secure image upload and media validation.
- Reliable notification and analytics handling.
- Consistent dashboard behavior and responsive user experience.
- Environment configuration and deployment diagnostics.

The existing application architecture and core functionality have been retained while addressing identified implementation and workflow issues.


---

## Merged final: Mobile-Fixed + notification and tablet fixes

This version starts from `EcoCollect-Mobile-Fixed` (phone-friendly stacked tables, Noto Sans Bengali + Inter fonts, repaired special characters) and adds:

- Notification bell items open the exact request for the signed-in role (`lib/notification-href.ts`); admin notifications open the Approve / Assign / Reject / Reassign / Cancel panel (`#admin-actions`).
- `#admin-actions`, `#pickup-action`, `#payment-action` links now scroll into view after the page data loads.
- Tablet navbar fix: below 1024px the menu button and panel are shown (previously nothing was visible between 768px and 1023px).
- 16px form controls on phones (no iOS zoom), `viewport` metadata, smaller Waste Categories heading on phones.
- Removed the public `/design-system` developer page.

Verified: server and client `tsc --noEmit`, `eslint src`, and `next build` (37/37 pages).

- **Footer waste categories:** footer category links now open `/waste-categories?category=<id>`, which shows only that category (with a "Show all categories" link) instead of the whole list. Unknown or inactive ids fall back to the full list.

## Performance pass (slow route changes)

| Cause | Fix | Effect |
|---|---|---|
| Every API call first requested a brand-new JWT (extra Next.js + MongoDB round trip) | `lib/api-token.ts` caches the token in memory until 1 minute before expiry, shares one in-flight request, and clears itself on sign-in/sign-out/account switch | Each page does one network call fewer per API request |
| Session was re-read from MongoDB on every server-side navigation | Better Auth `session.cookieCache` (3 minutes) | Protected-page navigation no longer waits on the database |
| Recharts (heavy) was bundled into all three dashboards | Charts are loaded on demand with a skeleton | Dashboard first-load JS: ~249 kB → ~132 kB |
| jsPDF (heavy) was bundled into the payment details page | Loaded only when "Download receipt" is clicked | `/dashboard/payments/[id]` first-load JS: ~252 kB → ~124 kB |
| Admin request panel fetched a full page of requests just to get the operator list | New `GET /api/admin/operator-options` returns only active operators | Lighter, faster panel |
| `npm run dev` compiled each page on first visit with webpack | `dev` script now uses Turbopack | Faster local route changes |
| Font family names | Font names are now quoted in Tailwind config | No fallback-font flicker from unquoted names |

Tip: judge speed with `npm run build && npm start` (production). `next dev` compiles every page the first time you open it and is always slower. On free hosting tiers the backend may "sleep" and the first request after a pause takes several seconds.
