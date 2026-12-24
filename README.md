# EcoCollect — Smart Waste Collection & Recycling Platform

EcoCollect is a full-stack waste collection and recycling management platform that connects customers, collection operators, and administrators through a centralized digital workflow.

The platform enables customers to submit waste collection requests, track service progress, review collection charges, and complete payments. Operators manage assigned collections, record actual waste quantities, and submit recycling information. Administrators oversee platform resources, manage service operations, and monitor system activity.

The application is built with a separate Next.js frontend and Express.js backend, supported by MongoDB, Better Auth, and integrated third-party services.

---

## Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [User Roles](#user-roles)
- [Core Capabilities](#core-capabilities)
- [Business Workflow](#business-workflow)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Database and Seed Scripts](#database-and-seed-scripts)
- [Frontend Routes](#frontend-routes)
- [API Reference](#api-reference)
- [Development Scripts](#development-scripts)
- [Validation and Testing](#validation-and-testing)
- [Security Considerations](#security-considerations)
- [Deployment Considerations](#deployment-considerations)
- [Author](#author)

---

## Overview

Waste collection involves several operational stages, including customer requests, service-area verification, operator assignment, collection scheduling, weight recording, payment processing, and recycling management.

When these activities are handled independently, tracking operational progress and maintaining consistent records becomes difficult.

EcoCollect addresses this problem through a centralized application that connects the complete collection workflow.

### Project Objectives

- Provide customers with a convenient waste collection request system.
- Allow administrators to manage service areas, categories, operators, and collection requests.
- Provide operators with tools to manage assigned collections.
- Calculate collection charges using actual collected quantities.
- Support online payment processing through SSLCommerz.
- Maintain recycling and waste-processing records.
- Provide role-specific dashboards and operational analytics.
- Support AI-assisted waste-management guidance.
- Maintain authenticated, role-aware access to application resources.

## Architecture

EcoCollect follows a separated frontend/backend architecture.

| Layer | Responsibility | Implementation |
|---|---|---|
| Presentation | Public pages, dashboards, forms, and user interactions | Next.js App Router |
| Authentication | Registration, login, session management, and OAuth | Better Auth |
| API | Business operations, validation, and authorization | Express.js REST API |
| Data persistence | User-related and operational records | MongoDB and Mongoose |
| Payment integration | Checkout initialization and payment verification | SSLCommerz |
| AI integration | Waste-management and recycling assistance | Google Gemini |
| Media storage | Supported image uploads | Cloudinary |

The frontend communicates with the Express API for the platform's core business operations. Better Auth handles authentication through the Next.js application, while the Express backend verifies authenticated requests using JWT verification.

The application also contains Next.js Route Handlers for authentication and selected frontend-side operations.

### Architectural Boundaries

- Frontend components handle presentation and user interaction.
- Next.js Route Handlers handle selected frontend-side server operations.
- Express route handlers expose the main business API.
- Middleware enforces authentication and role-based access.
- Service modules encapsulate shared business workflow logic.
- Mongoose models define and persist application records.

---

## User Roles

The application supports three primary roles.

| Role | Responsibilities | Dashboard |
|---|---|---|
| Customer | Submit collection requests, monitor progress, review charges, make payments, and manage personal information. | `/dashboard` |
| Operator | Manage assigned requests, schedule pickups, record collected weights, and submit recycling information. | `/operator/dashboard` |
| Admin | Manage platform resources, review requests, assign operators, and monitor operational activity. | `/admin/dashboard` |

### Customer

Customers can:

- Register and authenticate using supported authentication methods.
- Submit waste collection requests containing multiple waste categories.
- Provide pickup information and estimated waste quantities.
- Review estimated collection charges.
- Track request status and collection progress.
- View request details and collection information.
- Cancel eligible requests.
- Access payment history and transaction details.
- Update profile information and avatar.
- Receive in-app notifications.

### Operator

Operators can:

- Access their assigned collection requests.
- Review customer and pickup information.
- Confirm collection schedules.
- Record actual collected quantities by waste category.
- Submit collection proof images where supported.
- Add collection-related information.
- Update recycling and processing records.
- Select an available recycling center where applicable.
- Complete eligible collection workflows.

Operator access is restricted to the requests assigned to the authenticated Operator.

### Admin

Administrators can:

- View operational summaries and analytics.
- Review and manage collection requests.
- Approve or reject eligible requests.
- Assign and reassign Operators.
- Create and manage waste categories.
- Configure category pricing and information.
- Manage service areas.
- Create, update, activate, and deactivate Operator accounts.
- Manage recycling centers.
- Review Operator details and performance information.

---

## Core Capabilities

### Public Website

- Responsive public-facing homepage.
- Navigation with authentication-aware links.
- Role-aware dashboard navigation.
- Services and waste-category pages.
- Category descriptions, accepted examples, images, and configured pricing.
- About, privacy policy, and terms pages.
- Configurable support contact information and social links.

### Collection Request Management

- Multi-category collection requests.
- Estimated quantity input.
- Pickup and service-area information.
- Category availability and pricing validation.
- Request ownership enforcement.
- Request status tracking.
- Eligible cancellation handling.
- Request details and status history presentation.

### Operator Collection Management

- Assigned-request listing.
- Pickup scheduling.
- Actual-weight recording.
- Collection proof image upload.
- Recycling information management.
- Collection completion validation.

### Payment Processing

- SSLCommerz checkout integration.
- Payment initialization through the backend.
- Gateway callback handling.
- Payment verification.
- Payment history and transaction details.
- Protection against stale payment callback updates.
- Server-side payment status management.

Payment status is determined by backend verification rather than frontend navigation or success-page display.

### Recycling Management

- Per-category recycling records.
- Recyclable and non-recyclable weight recording.
- Recycling-center association where applicable.
- Weight-balance validation.
- Processing-state tracking.
- Collection completion validation.

### AI Assistant

- Chat interface for waste-management guidance.
- Server-side Gemini API integration.
- Backend request handling and rate limiting.

### Notifications

- User-specific notifications.
- Notification listing.
- Individual read-state updates.
- Mark-all-as-read operation.

### Analytics

- Admin operational analytics.
- Customer activity summaries.
- Operator collection summaries.
- Dashboard charts and recent request information.

### Media Management

- Cloudinary-backed media storage.
- Supported image-upload workflows.
- Server-side file validation.
- Upload configuration checks.

> External integrations require valid provider credentials and correct environment configuration. Their implementation in the repository does not establish that production credentials or live provider accounts are configured.

---

## Business Workflow

The main collection lifecycle is represented by the following request states:

```text
Customer submits a collection request
                 |
                 v
             REQUESTED
                 |
          Admin review
                 |
                 v
              APPROVED
                 |
        Operator schedules pickup
                 |
                 v
             SCHEDULED
                 |
       Operator records actual weight
                 |
                 v
             COLLECTED
                 |
       Backend calculates final fee
                 |
                 v
          AWAITING_PAYMENT
                 |
       Customer completes payment
                 |
       Backend verifies transaction
                 |
                 v
                PAID
                 |
       Operator records recycling data
                 |
                 v
             COMPLETED
```

Alternative terminal outcomes include:

- `REJECTED`
- `CANCELLED`

### Request Statuses

| Status | Description |
|---|---|
| `REQUESTED` | A customer has submitted a collection request. |
| `APPROVED` | An administrator has approved the request. |
| `REJECTED` | The request has been rejected. |
| `SCHEDULED` | Collection has been scheduled by an Operator. |
| `COLLECTED` | Actual collection information has been recorded. |
| `AWAITING_PAYMENT` | The request is waiting for payment. |
| `PAID` | Payment has been verified successfully. |
| `COMPLETED` | The collection and recycling workflow is complete. |
| `CANCELLED` | The request has been cancelled. |

### Payment Statuses

| Status | Description |
|---|---|
| `UNPAID` | No successful payment has been recorded. |
| `PENDING` | A payment transaction is awaiting confirmation. |
| `PAID` | The payment has been successfully verified. |
| `FAILED` | The payment attempt failed. |

Request status and payment status are separate domain concepts. A request transition must not be interpreted as proof of a successful payment.

### Collection Fee Calculation

The backend calculates the final collection fee using the actual collected quantity and the saved unit price.

```text
Final Fee = Σ (Actual Collected Weight × Saved Price per KG)
```

The unit price saved with the request is used for the final calculation. Later category-price changes should not retroactively alter an existing request's saved pricing information.

### Recycling Weight Validation

For each applicable waste category:

```text
Recyclable Weight + Non-Recyclable Weight
                  =
          Actual Collected Weight
```

The backend validates the relevant quantities and processing state before allowing the collection workflow to be completed.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend framework | Next.js 15, App Router |
| UI library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI primitives | Radix UI |
| Animation | Framer Motion |
| Smooth scrolling | Lenis |
| Charts | Recharts |
| Backend runtime | Node.js |
| Backend framework | Express.js 4 |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | Better Auth |
| JWT verification | `jose` |
| Validation | Zod |
| Payment gateway | SSLCommerz |
| AI provider | Google Gemini |
| Image hosting | Cloudinary |
| Security middleware | Helmet, CORS |
| File handling | Multer, file-type |
| Package manager | npm |
| Version control | Git |

---

## Repository Structure

```text
smart-waste-platform/
│
├── client/
│   ├── public/
│   ├── scripts/
│   │   ├── seed-admin.ts
│   │   └── seed-demo.ts
│   │
│   ├── src/
│   │   ├── app/
│   │   │   ├── admin/
│   │   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── operator/
│   │   │   ├── about/
│   │   │   ├── chat/
│   │   │   ├── notifications/
│   │   │   ├── services/
│   │   │   └── waste-categories/
│   │   │
│   │   ├── components/
│   │   ├── lib/
│   │   └── types/
│   │
│   ├── .env.example
│   ├── package.json
│   └── next.config.ts
│
├── server/
│   ├── scripts/
│   │   └── seed-bangladesh-areas.ts
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   └── server.ts
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
├── README.md
└── FIXES_APPLIED.md
```

The structure above highlights the principal application directories. Individual implementation files are maintained within their respective modules.

---

## Getting Started

### Prerequisites

Install the following tools before running the application:

- Node.js LTS compatible with the project dependencies.
- npm.
- Git.
- MongoDB local instance or MongoDB Atlas database.
- Provider credentials for the integrations you intend to use:
  - Google OAuth
  - SSLCommerz
  - Google Gemini
  - Cloudinary

### 1. Clone the Repository

```bash
git clone https://github.com/mdrakibulislammasud/smart-waste-platform.git

cd smart-waste-platform
```

### 2. Install Frontend Dependencies

```bash
cd client

npm ci
```

### 3. Configure the Frontend Environment

Create the frontend environment file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

Configure the required values in `client/.env.local`.

### 4. Install Backend Dependencies

Open a separate terminal from the repository root.

```bash
cd server

npm ci
```

### 5. Configure the Backend Environment

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Configure the required values in `server/.env`.

Ensure that shared configuration values match between the frontend and backend.

### 6. Start the Backend

From the `server` directory:

```bash
npm run dev
```

The default local API address is:

```text
http://localhost:5000
```

Health endpoint:

```text
http://localhost:5000/health
```

### 7. Start the Frontend

From the `client` directory in a separate terminal:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## Environment Configuration

The `.env.example` files are the authoritative reference for environment variable names.

Do not rename variables or introduce additional configuration without updating the corresponding application code and environment template.

### Frontend — `client/.env.local`

| Variable | Purpose |
|---|---|
| `BETTER_AUTH_URL` | Better Auth base URL. |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Browser-accessible Better Auth URL. |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth. |
| `MONGODB_URI` | MongoDB connection string for frontend-side authentication/database operations. |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID. |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret. |
| `ADMIN_NAME` | Initial Admin account name. |
| `ADMIN_EMAIL` | Initial Admin account email. |
| `ADMIN_PHONE` | Initial Admin account phone number. |
| `ADMIN_PASSWORD` | Initial Admin account password. |
| `INTERNAL_API_SECRET` | Shared secret for protected internal frontend/backend operations. |
| `API_BASE_URL` | Server-side Express API base URL. |
| `NEXT_PUBLIC_API_URL` | Browser-accessible Express API base URL. |
| `DEMO_ADMIN_EMAIL` | Optional demo Admin email. |
| `DEMO_ADMIN_PHONE` | Optional demo Admin phone number. |
| `DEMO_ADMIN_PASSWORD` | Optional demo Admin password. |
| `DEMO_OPERATOR_EMAIL` | Optional demo Operator email. |
| `DEMO_OPERATOR_PHONE` | Optional demo Operator phone number. |
| `DEMO_OPERATOR_PASSWORD` | Optional demo Operator password. |
| `DEMO_CUSTOMER_EMAIL` | Optional demo Customer email. |
| `DEMO_CUSTOMER_PHONE` | Optional demo Customer phone number. |
| `DEMO_CUSTOMER_PASSWORD` | Optional demo Customer password. |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Optional public support email. |
| `NEXT_PUBLIC_SUPPORT_PHONE` | Optional public support phone. |
| `NEXT_PUBLIC_FACEBOOK_URL` | Optional Facebook URL. |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Optional Instagram URL. |
| `NEXT_PUBLIC_LINKEDIN_URL` | Optional LinkedIn URL. |
| `NEXT_PUBLIC_YOUTUBE_URL` | Optional YouTube URL. |

### Backend — `server/.env`

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Runtime environment. |
| `PORT` | Express server port. Defaults to `5000`. |
| `CLIENT_URL` | Frontend origin allowed by CORS. |
| `MONGODB_URI` | MongoDB connection string. |
| `BETTER_AUTH_URL` | Better Auth issuer/base URL used for JWT verification. |
| `PAYMENT_PROVIDER` | Payment provider configuration. |
| `SSLCOMMERZ_STORE_ID` | SSLCommerz merchant store ID. |
| `SSLCOMMERZ_STORE_PASSWORD` | SSLCommerz merchant password. |
| `SSLCOMMERZ_IS_LIVE` | Selects live or sandbox provider mode. |
| `API_PUBLIC_URL` | Public backend URL used for payment callbacks. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. |
| `GEMINI_API_KEY` | Google Gemini API key. |
| `GEMINI_MODEL` | Gemini model identifier. |
| `CLIENT_APP_URL` | Frontend application URL used by backend flows. |
| `INTERNAL_API_SECRET` | Shared internal API secret. |

### Local Development Configuration

Typical local URLs:

```text
Frontend:
http://localhost:3000

Express API:
http://localhost:5000

Express API base:
http://localhost:5000/api
```

Important configuration relationships:

- `CLIENT_URL` must match the frontend origin.
- `CLIENT_APP_URL` must point to the frontend application.
- `BETTER_AUTH_URL` must match the configured authentication base URL.
- `INTERNAL_API_SECRET` must match in both application environments.
- `NEXT_PUBLIC_API_URL` and `API_BASE_URL` must point to the intended Express API base.
- `API_PUBLIC_URL` must be a publicly reachable HTTPS URL when deployed payment callbacks require it.

Never commit real secrets, passwords, tokens, or database credentials.

---

## Database and Seed Scripts

EcoCollect uses MongoDB for authentication-related and operational data.

Seed scripts are provided for initial account setup and selected development data.

### Initial Admin Account

From the `client` directory:

1. Configure `ADMIN_NAME`.
2. Configure `ADMIN_EMAIL`.
3. Configure `ADMIN_PHONE`.
4. Configure `ADMIN_PASSWORD`.

Run:

```bash
npm run seed:admin
```

Use a secure password and protect the initial Admin credentials.

### Demo Data

Demo data is optional.

Configure the relevant `DEMO_*` variables in the frontend environment file.

Run from `client`:

```bash
npm run seed:demo
```

Review the seed script before using it against a database containing real operational data.

### Bangladesh Service Areas

From the `server` directory:

```bash
npm run seed:bangladesh-areas
```

This script prepares service-area records for the application. Review the resulting records in the Admin interface before making them available to customers.

---

## Frontend Routes

The following routes are present in the current Next.js App Router source.

### Public and Shared Routes

| Route | Purpose |
|---|---|
| `/` | Public homepage |
| `/about` | About EcoCollect |
| `/services` | Service overview |
| `/waste-categories` | Waste-category information |
| `/sign-in` | User sign-in |
| `/sign-up` | Customer registration |
| `/auth/redirect` | Authentication redirect handling |
| `/chat` | AI assistant interface |
| `/notifications` | User notifications |
| `/privacy-policy` | Privacy policy |
| `/terms` | Terms and conditions |
| `/forbidden` | Forbidden access page |
| `/unauthorized` | Unauthorized access page |

### Customer Routes

| Route | Purpose |
|---|---|
| `/dashboard` | Customer dashboard |
| `/dashboard/request-pickup` | Submit a collection request |
| `/dashboard/requests` | Customer request listing |
| `/dashboard/requests/[id]` | Collection request details |
| `/dashboard/payments` | Payment history |
| `/dashboard/payments/[id]` | Payment details |
| `/dashboard/profile` | Customer profile |

### Operator Routes

| Route | Purpose |
|---|---|
| `/operator/dashboard` | Operator dashboard |
| `/operator/requests` | Assigned request listing |
| `/operator/requests/[id]` | Assigned request details |
| `/operator/dashboard/requests/[id]` | Operator dashboard request details |
| `/operator/dashboard/profile` | Operator profile |
| `/operator/recycling` | Recycling management |

### Admin Routes

| Route | Purpose |
|---|---|
| `/admin/dashboard` | Admin dashboard |
| `/admin/dashboard/requests` | Request management |
| `/admin/dashboard/categories` | Category management |
| `/admin/dashboard/areas` | Service-area management |
| `/admin/dashboard/operators` | Operator management |
| `/admin/dashboard/operators/[id]` | Operator details and performance |
| `/admin/dashboard/recycling-centers` | Recycling-center management |
| `/admin/dashboard/profile` | Admin profile |
| `/admin/areas` | Service-area management entry point |
| `/admin/categories` | Category management entry point |
| `/admin/operators` | Operator management entry point |
| `/admin/operators/[id]` | Operator details |
| `/admin/requests` | Request management entry point |
| `/admin/requests/[id]` | Request details |

---

## API Reference

The Express API is mounted through `server/src/server.ts`.

### Base Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | API information |
| `GET` | `/health` | Health check |
| `GET` | `/api/categories` | Active waste categories |

### Collection Requests

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/requests/areas` | Retrieve available service areas |
| `POST` | `/api/requests/images` | Upload request images |
| `POST` | `/api/requests` | Create a collection request |
| `GET` | `/api/requests` | List customer requests |
| `GET` | `/api/requests/:id` | Retrieve request details |
| `PATCH` | `/api/requests/:id/cancel` | Cancel an eligible request |

### Admin Operations

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/admin/requests` | List collection requests |
| `GET` | `/api/admin/requests/:id` | Retrieve request details |
| `PATCH` | `/api/admin/requests/:id/cancel` | Cancel an eligible request |
| `POST` | `/api/admin/requests/:id/approve` | Approve a request |
| `PATCH` | `/api/admin/requests/:id/reject` | Reject a request |
| `PATCH` | `/api/admin/requests/:id/reassign` | Reassign an Operator |
| `GET` | `/api/admin/categories` | List categories |
| `POST` | `/api/admin/categories` | Create a category |
| `PATCH` | `/api/admin/categories/:id` | Update a category |
| `DELETE` | `/api/admin/categories/:id` | Delete or deactivate a category |
| `GET` | `/api/admin/areas` | List service areas |
| `POST` | `/api/admin/areas` | Create a service area |
| `PATCH` | `/api/admin/areas/:id` | Update a service area |
| `DELETE` | `/api/admin/areas/:id` | Delete or deactivate a service area |
| `GET` | `/api/admin/recycling-centers` | List recycling centers |
| `POST` | `/api/admin/recycling-centers` | Create a recycling center |
| `PATCH` | `/api/admin/recycling-centers/:id` | Update a recycling center |
| `DELETE` | `/api/admin/recycling-centers/:id` | Delete a recycling center |
| `GET` | `/api/admin/operators` | List Operators |
| `POST` | `/api/admin/operators` | Create an Operator |
| `PATCH` | `/api/admin/operators/:id` | Update an Operator |
| `DELETE` | `/api/admin/operators/:id` | Delete or deactivate an Operator |
| `GET` | `/api/admin/operators/:id/details` | Retrieve Operator details and performance |

### Operator Operations

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/operator/requests` | List assigned requests |
| `GET` | `/api/operator/requests/:id` | Retrieve assigned request details |
| `PATCH` | `/api/operator/requests/:id/schedule` | Schedule a collection |
| `POST` | `/api/operator/requests/:id/collect` | Record collected quantities |
| `GET` | `/api/operator/recycling` | List recycling records |
| `PATCH` | `/api/operator/requests/:id/recycling/:itemId` | Update recycling information |
| `POST` | `/api/operator/requests/:id/complete` | Complete an eligible request |
| `POST` | `/api/operator/requests/:id/proof-image` | Upload collection proof |

### Payment Operations

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/payments/checkout/:requestId` | Initialize checkout |
| `GET` | `/api/payments` | List payment records |
| `GET` | `/api/payments/:id` | Retrieve payment details |
| `POST` | `/api/payments/:id/verify` | Verify a payment |
| `POST` | `/api/payments/:id/cancel` | Cancel an eligible payment |

### Payment Gateway Callbacks

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/payments/callback/success` | Process successful payment callback |
| `POST` | `/api/payments/callback/ipn` | Process gateway IPN notification |
| `POST` | `/api/payments/callback/fail` | Process failed payment callback |
| `POST` | `/api/payments/callback/cancel` | Process cancelled payment callback |

### Analytics

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/analytics/admin` | Admin analytics |
| `GET` | `/api/analytics/customer` | Customer analytics |
| `GET` | `/api/analytics/operator` | Operator analytics |

### AI Assistant

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/ai/chat` | Submit an AI chat message |

### Notifications

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/notifications` | Retrieve notifications |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read |
| `PATCH` | `/api/notifications/:id/read` | Mark one notification as read |

### Profile

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/profile/me` | Retrieve current user profile |
| `PATCH` | `/api/profile/me` | Update current user profile |
| `POST` | `/api/profile/me/avatar` | Upload profile avatar |

### Next.js Route Handlers

The frontend also contains the following Next.js API handlers.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/auth/[...all]` | Better Auth request handling |
| `POST` | `/api/auth/[...all]` | Better Auth request handling |
| `POST` | `/api/ai/chat` | Frontend-side AI chat handler |
| `GET` | `/api/categories` | Frontend-side category handler |
| `GET` | `/api/internal/operators` | Internal Operator listing |
| `POST` | `/api/internal/operators` | Internal Operator creation |
| `PATCH` | `/api/internal/operators/:id` | Internal Operator update |
| `DELETE` | `/api/internal/operators/:id` | Internal Operator deletion |

The Next.js Route Handlers and Express endpoints are separate application routes. Their presence does not imply that they share the same authorization rules or implementation.

For exact request schemas, response structures, and middleware requirements, refer to the corresponding source files.

---

## Development Scripts

### Frontend Scripts

Run these commands from `client/`.

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run seed:admin` | Create the initial Admin account |
| `npm run seed:demo` | Prepare optional demo data |

### Backend Scripts

Run these commands from `server/`.

| Command | Description |
|---|---|
| `npm run dev` | Start the Express development server |
| `npm run build` | Compile the TypeScript backend |
| `npm run start` | Start the compiled backend |
| `npm run typecheck` | Run backend TypeScript checks |
| `npm run seed:bangladesh-areas` | Seed Bangladesh service areas |

---

## Validation and Testing

Run the following checks before merging changes or preparing a deployment.

### Frontend

```bash
cd client

npm ci
npm run typecheck
npm run lint
npm run build
```

### Backend

```bash
cd server

npm ci
npm run typecheck
npm run build
```

### Recommended Functional Test Coverage

| Area | Scenarios |
|---|---|
| Authentication | Registration, sign-in, sign-out, Google OAuth |
| Authorization | Customer, Operator, and Admin access boundaries |
| Collection requests | Create, list, view, approve, reject, cancel |
| Operator workflow | Assignment, scheduling, collection, proof upload |
| Pricing | Estimated fee and actual-weight final calculation |
| Payments | Checkout, success, failure, cancellation, verification |
| Recycling | Item processing, weight balance, completion |
| Notifications | Listing, individual read, read-all |
| Profiles | Profile update and avatar upload |
| AI | Chat request and provider response |
| Analytics | Role-specific dashboard data |
| Responsive UI | Mobile, tablet, and desktop layouts |

A successful TypeScript check or production build verifies compilation and static checks. It does not independently establish that external integrations, database workflows, payment callbacks, or browser interactions work correctly.

---

## Security Considerations

- Keep credentials and secrets outside source control.
- Use unique, strong secrets for authentication and internal API communication.
- Enforce authentication and role authorization on the server.
- Do not rely solely on frontend route protection.
- Verify request ownership before exposing customer-specific records.
- Restrict Operator access to assigned requests.
- Validate request data on the backend.
- Verify payment results on the server.
- Do not treat a browser redirect as proof of successful payment.
- Validate uploaded file types and sizes.
- Use HTTPS for deployed applications.
- Keep provider credentials private.
- Avoid exposing personal, payment, and operational information in logs or API responses.

---

## Deployment Considerations

Before deploying EcoCollect:

1. Configure production MongoDB connectivity.
2. Set production authentication URLs and secrets.
3. Configure frontend and backend origins.
4. Set the shared internal API secret.
5. Configure SSLCommerz credentials and callback URLs.
6. Configure Cloudinary credentials.
7. Configure the Gemini API key and model.
8. Verify file upload permissions and provider settings.
9. Run clean dependency installation and production builds.
10. Test authentication, collection, payment, and recycling workflows in the deployed environment.
11. Review application logs and error handling.
12. Confirm that no development credentials or environment files are exposed.

Production readiness should be assessed using actual deployment and integration tests rather than source-code inspection alone.

---

## Author

**Md Masud Rana**
Aspiring Full Stack Web Engineer

- GitHub: [@mdrakibulislammasud](https://github.com/mdrakibulislammasud)
- LinkedIn: [Md Masud Rana](https://www.linkedin.com/in/md-masud-rana)

---

Built to make waste collection more manageable and recycling operations more transparent.
