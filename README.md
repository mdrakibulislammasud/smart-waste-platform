# ♻️ EcoCollect — Smart Waste Collection & Recycling Platform

EcoCollect is a full-stack Smart Waste Collection and Recycling Platform developed for **Assignment 10 (Category 14)**. It provides a shared digital workflow for customers who request waste pickup, operators who collect and process waste, and administrators who manage platform operations.

The platform brings collection requests, operator assignment, pickup scheduling, actual-weight recording, payment, recycling records, notifications, and AI-assisted recycling guidance into one application.

---

## Contents

- [Project Overview](#project-overview)
- [User Roles](#user-roles)
- [Core Features](#core-features)
- [Collection and Payment Workflow](#collection-and-payment-workflow)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Database and Seed Scripts](#database-and-seed-scripts)
- [Available Routes](#available-routes)
- [API Overview](#api-overview)
- [Quality Checks](#quality-checks)
- [Security Notes](#security-notes)
- [Assignment Scope](#assignment-scope)
- [Author](#author)

---

## Project Overview

Traditional waste collection can be difficult to coordinate when customers, collection teams, and recycling operations use disconnected processes. EcoCollect provides a centralized platform to make those activities easier to request, manage, and follow.

The application uses a separated frontend and backend architecture:

- **Frontend:** Next.js application for public pages, authentication, customer experiences, and role-based dashboards.
- **Backend:** Express.js REST API for collection operations, payment processing, analytics, notifications, AI requests, and profile-related services.
- **Database:** MongoDB stores application and operational records.

## User Roles

The application supports exactly three roles, as required by the assignment.

| Role | Main responsibility | Dashboard route |
|---|---|---|
| **Customer** | Request waste collection, track requests, review fees, make payments, and view recycling information. | `/dashboard` |
| **Operator** | Manage assigned pickups, schedule collection, record actual weights, and submit recycling results. | `/operator/dashboard` |
| **Admin** | Manage platform resources, review requests, assign operators, and monitor operations. | `/admin/dashboard` |

Public registration is intended for Customer accounts. Operator accounts are created by an Admin, while initial Admin setup is handled through the dedicated seed script. Users must not be able to promote themselves to another role.

## Core Features

### Public Website

- Responsive navigation with authentication-aware links and role-based dashboard access.
- Home page introducing the platform, collection services, and recycling awareness.
- Services page and dynamically loaded waste categories.
- Category information including descriptions, accepted examples, images, and configured price per kilogram where available.
- Footer with navigation, contact, and policy links.

### Customer

- Email/password authentication and Google sign-in configuration.
- Customer dashboard with request and collection summaries.
- Multi-category waste pickup request form with estimated weights and pickup details.
- Estimated fee review based on the configured category prices.
- Personal collection request list, search/filter controls, request details, and status timeline.
- Cancellation of eligible requests before collection begins.
- Payment history and transaction details.
- Profile management and in-app notifications.

### Operator

- Operator dashboard and assigned-request view.
- Access limited to requests assigned to the signed-in Operator.
- Pickup schedule confirmation.
- Recording of actual collected weight by waste category, optional collection proof, and notes.
- Backend final-fee calculation using actual weight and the saved category price.
- Recycling records for recyclable and non-recyclable quantities, with optional recycling-center selection.

### Admin

- Admin dashboard with operational summaries and analytics views.
- Waste category management, including category information, pricing, images, and active status.
- Operator account management and activation controls.
- Collection service-area management.
- Collection request review, approval/rejection, operator assignment, and reassignment where permitted.
- Recycling-center management interface.

### Payments, AI, Media, and Notifications

- **Payments:** SSLCommerz integration configuration with sandbox mode supported through environment variables. Payment sessions and verification are handled by the backend.
- **AI assistant:** Chat interface and server-side Gemini API configuration for waste-management and recycling guidance.
- **Media:** Cloudinary configuration for supported image-upload workflows.
- **Notifications:** User-specific in-app notifications with read-state support.
- **Analytics:** Dashboard chart components and backend analytics routes.

> Third-party services require valid credentials and correct provider-side configuration. Their presence in the codebase does not mean a production account or live deployment has already been configured.

## Collection and Payment Workflow

The main business workflow follows the assignment's request and payment lifecycle:

```text
Customer submits request
        │
        ▼
     REQUESTED
        │ Admin reviews and assigns an Operator
        ▼
     APPROVED
        │ Operator confirms pickup date/time
        ▼
     SCHEDULED
        │ Operator records actual collected weights
        ▼
     COLLECTED
        │ Backend calculates the final fee
        ▼
  AWAITING_PAYMENT
        │ Customer pays; backend verifies gateway result
        ▼
       PAID
        │ Operator records recycling results for all categories
        ▼
    COMPLETED
```

Alternative request outcomes include `REJECTED` and `CANCELLED`. Payment status is tracked separately from request status using `UNPAID`, `PENDING`, `PAID`, and `FAILED`.

**Final fee calculation:**

`Final Fee = Σ (Actual Collected Weight × Saved Price per KG)`

The saved unit price is retained with the request so a later category-price update does not retroactively change the price used for an existing request. Recycling validation follows the assignment rule:

`Recyclable Weight + Non-Recyclable Weight = Actual Collected Weight`

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript |
| Styling and UI | Tailwind CSS, Radix UI primitives, reusable UI components |
| Animation and interaction | Framer Motion, Lenis |
| Charts | Recharts |
| Backend | Node.js, Express.js 4, TypeScript |
| Database | MongoDB, Mongoose; MongoDB adapter for Better Auth |
| Authentication | Better Auth, JWT verification with `jose`, role-based access control |
| Payment | SSLCommerz |
| AI | Google Gemini API |
| Image hosting | Cloudinary |
| Validation and security | Zod, Helmet, CORS, Multer/file-type validation |
| Package manager | npm |
| Version control | Git and GitHub |

---

## Project Structure

```text
smart-waste-platform/
├── client/                         # Next.js frontend and Better Auth setup
│   ├── public/                     # Static images and assets
│   ├── scripts/                    # Admin, demo, and category seed scripts
│   ├── src/
│   │   ├── app/                    # App Router pages and route handlers
│   │   │   ├── admin/              # Admin pages and dashboard
│   │   │   ├── dashboard/          # Customer dashboard
│   │   │   ├── operator/           # Operator dashboard and workflows
│   │   │   ├── api/                # Next.js API route handlers
│   │   │   ├── chat/               # AI assistant interface
│   │   │   ├── notifications/      # Notifications page
│   │   │   ├── services/           # Public services page
│   │   │   └── waste-categories/   # Public category page
│   │   ├── components/             # Shared and role-specific UI components
│   │   ├── lib/                    # Auth, API, database, and shared utilities
│   │   └── types/                  # Shared frontend types
│   ├── .env.example                # Frontend environment template
│   ├── package.json
│   └── next.config.ts
│
├── server/                         # Express REST API
│   ├── scripts/                    # Bangladesh service-area seed script
│   ├── src/
│   │   ├── config/                 # Database and Cloudinary configuration
│   │   ├── constants/              # Request/payment status constants
│   │   ├── middleware/             # Authentication and authorization
│   │   ├── models/                 # Mongoose data models
│   │   ├── routes/                 # Admin, request, operator, payment,
│   │   │                           # analytics, AI, notification, and profile APIs
│   │   ├── services/               # Business workflow services
│   │   └── server.ts               # Express application entry point
│   ├── .env.example                # Backend environment template
│   └── package.json
│
├── .gitignore
├── ASSIGNMENT_COMPLIANCE_NOTES.md
├── ASSIGNMENT_FIXES_APPLIED.md
├── FIXES_APPLIED.md
└── README.md
```

---

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js (use a current LTS release compatible with the dependencies)
- npm
- MongoDB local instance or MongoDB Atlas database
- Git
- Provider accounts/credentials for Google OAuth, SSLCommerz, Gemini, and Cloudinary when using those integrations

### 1. Clone the repository

```bash
git clone https://github.com/mdrakibulislammasud/smart-waste-platform.git
cd smart-waste-platform
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Create the frontend environment file

Copy the example file:

```bash
# macOS / Linux
cp .env.example .env.local
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```

Open `client/.env.local` and set the values described in [Environment Configuration](#environment-configuration).

### 4. Install backend dependencies

Open a second terminal from the project root:

```bash
cd server
npm install
```

### 5. Create the backend environment file

```bash
# macOS / Linux
cp .env.example .env
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

Configure `server/.env`. The `MONGODB_URI`, `BETTER_AUTH_URL`, `CLIENT_URL`, and `INTERNAL_API_SECRET` values must be consistent with the frontend configuration where noted below.

### 6. Run the application

Start the backend in the `server` terminal:

```bash
npm run dev
```

The local Express API listens at:

- API root: `http://localhost:5000/`
- Health check: `http://localhost:5000/health`

Start the frontend in a separate terminal:

```bash
cd client
npm run dev
```

Open the application at `http://localhost:3000`.

---

## Environment Configuration

Both environment templates are included in the repository. Use them as the source of truth for variable names.

### `client/.env.local`

| Variable | Purpose |
|---|---|
| `BETTER_AUTH_URL` | Base URL used by Better Auth. For local development: `http://localhost:3000`. |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Browser-visible Better Auth URL; keep it aligned with `BETTER_AUTH_URL`. |
| `BETTER_AUTH_SECRET` | Strong secret used by Better Auth. Use a unique secret with at least 32 characters. |
| `MONGODB_URI` | MongoDB connection string used by the frontend-side auth/database setup. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials. |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Initial Admin seed details. Use a strong password of at least 12 characters. |
| `INTERNAL_API_SECRET` | Shared secret; must match the backend value. |
| `API_BASE_URL` | Server-side Express API base URL. Local value: `http://localhost:5000/api`. |
| `NEXT_PUBLIC_API_URL` | Browser-facing Express API base URL. Local value: `http://localhost:5000/api`. |
| `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD` | Optional demo Admin account configuration. |
| `DEMO_OPERATOR_EMAIL` / `DEMO_OPERATOR_PASSWORD` | Optional demo Operator account configuration. |
| `DEMO_CUSTOMER_EMAIL` / `DEMO_CUSTOMER_PASSWORD` | Optional demo Customer account configuration. |
| `NEXT_PUBLIC_SUPPORT_EMAIL` / `NEXT_PUBLIC_SUPPORT_PHONE` | Optional public contact details shown by the website. |

### `server/.env`

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Runtime environment, for example `development` or `production`. |
| `PORT` | Express port. Local default: `5000`. |
| `CLIENT_URL` | Allowed frontend origin for CORS. Local value: `http://localhost:3000`. |
| `MONGODB_URI` | MongoDB connection string. Use the same database for the application. |
| `BETTER_AUTH_URL` | Must match the frontend `BETTER_AUTH_URL`. |
| `PAYMENT_PROVIDER` | Payment provider setting; this project is configured for `sslcommerz`. |
| `SSLCOMMERZ_STORE_ID` / `SSLCOMMERZ_STORE_PASSWORD` | SSLCommerz credentials. |
| `SSLCOMMERZ_IS_LIVE` | Keep `false` for sandbox testing. Only enable live mode with approved production credentials and configuration. |
| `API_PUBLIC_URL` | Public HTTPS backend URL used for payment callbacks/IPN in deployment. Replace the example value before deployment. |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary credentials for media uploads. |
| `GEMINI_API_KEY` | Gemini API key for the AI assistant. |
| `GEMINI_MODEL` | Gemini model identifier; the example template uses `gemini-2.5-flash`. |
| `CLIENT_APP_URL` | Frontend URL used by backend flows. Local value: `http://localhost:3000`. |
| `INTERNAL_API_SECRET` | Must match `client/.env.local` exactly. |

**Important:** Do not commit `.env`, `.env.local`, passwords, API keys, OAuth secrets, database credentials, or payment credentials. Keep the example files populated only with placeholders.

---

## Database and Seed Scripts

Run seed scripts only after configuring the appropriate environment file and confirming that the target database is correct.

### Create the initial Admin account

From the `client` directory, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env.local`, then run:

```bash
npm run seed:admin
```

The script creates the account if it does not already exist and assigns the Admin role to that account. Protect the seed credentials and do not expose them publicly.

### Create demo accounts and sample data (optional)

From the `client` directory, configure the `DEMO_*` variables and run:

```bash
npm run seed:demo
```

The script prepares Admin, Operator, and Customer demo accounts and sample records for a Dhanmondi service area, a Plastic Bottles category, a scheduled request, and role-specific notifications. Existing accounts are reused only when their roles match the expected roles; the script does not reset existing passwords.

### Seed Bangladesh service areas (optional)

From the `server` directory, run:

```bash
npm run seed:bangladesh-areas
```

This script creates missing district service-area records for Bangladesh and preserves existing records and their active/inactive status. Review the service areas in the Admin interface before accepting customer requests.

---

## Available Routes

### Public and shared routes

| Route | Description |
|---|---|
| `/` | Public homepage |
| `/services` | Services overview |
| `/waste-categories` | Active waste categories |
| `/sign-in` | Sign-in page |
| `/sign-up` | Customer registration |
| `/chat` | AI assistant interface |
| `/notifications` | Signed-in user's notifications |
| `/privacy-policy` | Privacy policy |
| `/terms` | Terms and conditions |

### Customer routes

| Route | Description |
|---|---|
| `/dashboard` | Customer dashboard overview |
| `/dashboard/request-pickup` | Create a waste collection request |
| `/dashboard/requests` | Customer's collection requests |
| `/dashboard/requests/[id]` | Collection request details |
| `/dashboard/payments` | Payment history |
| `/dashboard/payments/[id]` | Payment details |
| `/dashboard/profile` | Customer profile |

### Operator routes

| Route | Description |
|---|---|
| `/operator/dashboard` | Operator dashboard overview |
| `/operator/requests` | Assigned collection requests |
| `/operator/requests/[id]` | Assigned request details and collection workflow |
| `/operator/recycling` | Recycling and processing records |
| `/operator/dashboard/profile` | Operator profile |

### Admin routes

| Route | Description |
|---|---|
| `/admin/dashboard` | Admin dashboard overview |
| `/admin/dashboard/requests` | Request management |
| `/admin/dashboard/categories` | Waste category management |
| `/admin/dashboard/operators` | Operator management |
| `/admin/dashboard/areas` | Service-area management |
| `/admin/dashboard/recycling-centers` | Recycling-center management |
| `/admin/dashboard/profile` | Admin profile |
| `/admin/requests/[id]` | Admin request details |

---

## API Overview

The Express application runs on port `5000` by default. Its root endpoint returns API information, and `/health` provides a health response.

| API base path | Responsibility |
|---|---|
| `/api/categories` | Active waste category data |
| `/api/requests` | Collection request operations |
| `/api/admin` | Administrative operations and resource management |
| `/api/operator` | Operator collection and recycling operations |
| `/api/payments` | Payment session and payment-related operations |
| `/api/payments/callback` | Payment gateway callback handling |
| `/api/analytics` | Dashboard analytics data |
| `/api/ai` | AI assistant endpoint(s) |
| `/api/notifications` | User notification operations |
| `/api/profile` | Profile operations |

Protected Express requests use the authentication token in the `Authorization` header:

```http
Authorization: Bearer <token>
```

The backend verifies authentication and applies role/resource access rules before protected operations. Refer to the route and middleware source for the exact request methods and payload schemas.

---

## Quality Checks

Run the checks before committing or preparing a deployment.

### Frontend

```bash
cd client
npm run typecheck
npm run build
```

### Backend

```bash
cd server
npm run typecheck
npm run build
```

A successful typecheck and production build confirm that the code compiles; they do **not** replace end-to-end testing. Manually test registration/login, role restrictions, request creation, Admin assignment, Operator collection, payment success/failure/cancellation, recycling validation, notifications, AI responses, and responsive layouts.

Suggested viewport checks:

| Device | Width |
|---|---:|
| Mobile | 375px / 390px |
| Tablet | 768px |
| Desktop | 1366px |
| Large desktop | 1920px |

---

## Security Notes

- Keep all secrets in environment variables and out of source control.
- Use HTTPS and production-specific secrets when deploying.
- Keep SSLCommerz in sandbox mode while testing.
- Never trust a frontend payment success page as proof of payment; payment status must depend on server-side gateway verification.
- Do not allow users to change their own roles.
- Enforce request ownership and Operator assignment checks on the backend, not only in the UI.
- Validate input on both client and server.
- Restrict uploaded image file types and sizes.
- Use active categories and service areas for new customer requests.
- Do not expose private customer, payment, or operational records to other users.

## Assignment Scope

This project is organized around the requirements in **Assignment 10 — Smart Waste Collection & Recycling Platform**. The assignment includes three roles, public pages, dashboards, request and payment lifecycle, recycling records, AI assistance, image uploads, notifications, validation, responsive UI, search/filter/pagination, JWT authorization, and MongoDB analytics.

Some integrations depend on external credentials and deployment configuration. Before submission, verify each required workflow in the running application and prepare the required submission information separately:

1. Live frontend URL.
2. Live backend URL.
3. GitHub repository URL.
4. Admin demo credentials.
5. Operator demo credentials.
6. Customer demo credentials.

Do not publish real passwords or production secrets in this README or in a public repository.

---

## Author

**Md Masud Rana**  
Aspiring Full Stack Web Engineer  

- GitHub: [@mdrakibulislammasud](https://github.com/mdrakibulislammasud)
- LinkedIn: [Md Masud Rana](https://www.linkedin.com/in/md-masud-r/)

---

<p align="center">
  Built with ❤️ to make waste collection smarter and recycling more accessible.
</p>
