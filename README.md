# ♻️ EcoCollect — Smart Waste Management Platform

A modern, technology-driven waste management and recycling platform that connects customers, waste collection operators, and administrators through a unified digital experience.

EcoCollect simplifies waste collection requests, supports recycling operations, provides payment management, and offers AI-powered assistance to make waste management more accessible, transparent, and efficient.

---

## 🌱 Project Overview

Traditional waste management often suffers from inefficient collection processes, limited transparency, and disconnected service providers.

EcoCollect addresses these challenges through a centralized platform where:

- Customers can explore services and request waste collection.
- Operators can manage assigned collection activities.
- Administrators can oversee users, operators, service areas, categories, and platform operations.

The platform is built with a separate frontend and backend architecture using modern web technologies.

## ✨ Features

### 👤 Customer
- Secure authentication and account management.
- Browse waste categories and available services.
- Submit waste pickup requests.
- View collection request details and status.
- Access payment history and payment details.
- Manage personal profile information.
- Receive notifications and track read status.
- Get assistance through an AI-powered chat interface.

### 🛠️ Operator
- Dedicated operator dashboard.
- View and manage assigned collection requests.
- Review collection request details.
- Access recycling-related information.
- Manage personal profile information.
- Receive notifications about platform activities.

### 🔐 Administrator
- Centralized administration dashboard.
- Monitor platform activities and analytics.
- Manage collection requests.
- Manage waste categories and service areas.
- Manage and oversee operators.
- Review platform operations.

### 🤖 AI Assistant
- Integrated AI-powered chat experience.
- Dedicated chat interface.
- Server-side Google Gemini API integration.

### 💳 Payment Management
- Payment dashboard and individual payment details.
- SSLCommerz integration configuration.
- Sandbox-ready payment environment.

### 🔔 Notifications & Account Management
- Notification bell and dedicated notifications page.
- Mark individual or all notifications as read.
- Role-specific profile management.
- Protected routes and role-based access control.
- Custom loading, error, unauthorized, forbidden, and not-found pages.

### 📱 Responsive Interface
- Responsive layouts for different screen sizes.
- Reusable UI components.
- Dashboard experiences for different user roles.

---

## 🧰 Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 15, React, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB, Mongoose |
| Authentication | Better Auth |
| AI Integration | Google Gemini API |
| Payment Integration | SSLCommerz |
| Charts | Recharts |
| Media Storage | Cloudinary |
| API Architecture | REST API |
| Version Control | Git, GitHub |

---

## 🏗️ Project Architecture

EcoCollect follows a separated frontend and backend architecture.

```text
smart-waste-platform/
│
├── client/                     # Next.js frontend
│   ├── scripts/                # Utility and seed scripts
│   ├── src/
│   │   ├── app/                # App Router pages and API routes
│   │   ├── components/         # Reusable UI components
│   │   └── lib/                # Shared utilities and configurations
│   ├── package.json
│   └── next.config.ts
│
├── server/                     # Express.js backend
│   ├── src/
│   │   ├── config/             # External service configurations
│   │   ├── models/             # Mongoose models
│   │   ├── routes/             # REST API routes
│   │   └── server.ts           # Server entry point
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

Follow these instructions to run EcoCollect locally.

### Prerequisites

Make sure you have installed:

- Node.js (compatible with the project dependencies)
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/mdrakibulislammasud/smart-waste-platform.git

cd smart-waste-platform
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Configure Frontend Environment

Create a `.env.local` file inside the `client` directory using the example template.

```bash
cp .env.example .env.local
```

On Windows PowerShell, you can also use:

```powershell
Copy-Item .env.example .env.local
```

Configure the required environment variables using your own credentials.

### 4. Install Backend Dependencies

Open another terminal from the project root:

```bash
cd server
npm install
```

### 5. Configure Backend Environment

Create a `.env` file inside the `server` directory.

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the required MongoDB connection and other backend service credentials according to `server/.env.example`.

**Security:** Never commit `.env`, `.env.local`, API keys, passwords, authentication secrets, or production credentials to GitHub.

---

## 🚀 Running the Application

### Start the Backend

From the `server` directory:

```bash
npm run dev
```

Backend API:

```text
http://localhost:5000
```

### Start the Frontend

Open another terminal and navigate to the `client` directory:

```bash
npm run dev
```

Frontend:

```text
http://localhost:3000
```

---

## 🧪 Demo Accounts & Sample Data

EcoCollect includes a demo seeding script for preparing sample application data.

The script creates or reuses demo accounts for:

- Administrator
- Operator
- Customer

It also inserts sample data, including a Dhanmondi service area, a Plastic Bottles category, a scheduled collection request, and role-specific notifications.

### Setup

1. Make sure `client/.env.local` is configured.
2. Configure the following demo account variables:

```env
DEMO_ADMIN_EMAIL=admin@ecocycle.local
DEMO_ADMIN_PASSWORD=your-unique-password

DEMO_OPERATOR_EMAIL=operator@ecocycle.local
DEMO_OPERATOR_PASSWORD=your-unique-password

DEMO_CUSTOMER_EMAIL=customer@ecocycle.local
DEMO_CUSTOMER_PASSWORD=your-unique-password
```

3. Use unique passwords of at least 12 characters.
4. Run the seed script from the `client` directory:

```bash
npm run seed:demo
```

Existing accounts are reused only when their roles match the expected demo roles. The script does not overwrite existing account passwords or change the role and activation status of existing accounts.

The sample data is designed to avoid duplication when the seed script is run again.

**Important:** Keep demo credentials private. Never use demo passwords for production accounts.

---

## 🔍 Quality Checks

Run the following commands before committing changes or preparing a release.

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

These checks help identify TypeScript errors, linting issues, and production build problems.

### Responsive Testing

Manually test the interface at common viewport widths:

| Device Category | Suggested Width |
|---|---:|
| Mobile | 375px |
| Mobile | 390px |
| Tablet | 768px |
| Desktop | 1366px |
| Large Desktop | 1920px |

A successful production build does not replace manual browser testing.

---

## 🔒 Security & Configuration

- Environment files are excluded from version control.
- Never expose API keys or database credentials in frontend code.
- Keep sensitive operations on the server.
- Use strong authentication secrets and unique passwords.
- Validate incoming API data.
- Apply authentication and role-based authorization to protected resources.
- Configure payment credentials securely.
- Use sandbox credentials when testing payment integrations.

---

## 🗺️ Future Improvements

Potential areas for future development:

- Real-time collection tracking.
- Interactive map-based collection management.
- Advanced recycling analytics.
- Automated operator assignment.
- Enhanced AI-powered waste classification.
- Dedicated mobile application.
- Expanded operational reporting and analytics.

---

## 👨‍💻 Author

**MD MASUD RANA**

Full Stack Web Engineer

- GitHub: [@mdrakibulislammasud](https://github.com/mdrakibulislammasud)
- LinkedIn: [MD Masud Rana](https://www.linkedin.com/in/md-masud-r/)

---

## 📄 License

This project is currently maintained as a personal software project. Licensing and usage permissions should be confirmed before redistribution.

---

<p align="center">
  Built with ❤️ to make waste management smarter and more sustainable.
</p>