# ♻️ Smart Waste Platform — EcoCollect

A modern, technology-driven waste management and recycling platform designed to make waste collection, recycling, and resource management smarter, more accessible, and more efficient.

EcoCollect connects customers, waste collection operators, and platform administrators through a unified digital platform. It simplifies waste pickup requests, supports recycling operations, provides payment management, and offers AI-powered assistance.

---

## 🌱 Overview

Traditional waste management often involves inefficient collection processes, limited transparency, and difficulty connecting waste producers with recycling services.

EcoCollect aims to address these challenges with a centralized platform where users can request waste collection, operators can manage collection activities, and administrators can oversee platform operations.

## ✨ Key Features

### 👤 Customer Features
- User authentication and account management.
- Browse waste categories and available services.
- Submit waste collection requests.
- Track collection request information and status.
- View request details and payment history.
- Access AI-powered chat assistance.

### 🛠️ Operator Features
- Operator dashboard.
- Manage assigned collection requests.
- Review collection request details.
- Access recycling-related information.
- Monitor operational activities.

### 🔐 Admin Features
- Centralized administration dashboard.
- Monitor platform activities and analytics.
- Manage collection requests.
- Manage waste categories and service areas.
- Manage and oversee operators.
- Review platform operations.

### 🤖 AI Assistant
- Integrated AI-powered chat experience.
- Dedicated chat interface.
- Server-side AI API integration.

### 💳 Payment Management
- Payment-related dashboard.
- Individual payment details.
- SSLCommerz integration configuration.
- Sandbox-ready payment environment.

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
| Payments | SSLCommerz |
| Charts | Recharts |
| API | REST API |
| Version Control | Git, GitHub |

---

## 🏗️ Project Architecture

EcoCollect uses a separated frontend and backend architecture.

```text
smart-waste-platform/
│
├── client/                  # Next.js frontend
│   ├── scripts/             # Utility scripts
│   ├── src/
│   │   ├── app/             # App Router pages and API routes
│   │   ├── components/      # Reusable UI components
│   │   └── lib/             # Shared utilities and configurations
│   ├── package.json
│   └── next.config.ts
│
├── server/                  # Express.js backend
│   ├── src/
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # REST API routes
│   │   └── server.ts        # Server entry point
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

- Node.js
- npm
- MongoDB (local instance or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/mdrakibulislammasud/smart-waste-platform.git
```

```bash
cd smart-waste-platform
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Configure Frontend Environment

Create a `.env.local` file inside the `client` directory.

Use the provided `.env.example` file as a reference.

```bash
cp .env.example .env.local
```

Update the environment variables with your own configuration.

### 4. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
```

### 5. Configure Backend Environment

Create a `.env` file inside the `server` directory.

Use the provided `.env.example` file as a reference.

```bash
cp .env.example .env
```

Configure your MongoDB connection, authentication settings, AI credentials, and payment provider credentials as required.

**Important:** Never commit `.env`, `.env.local`, API keys, passwords, or production credentials to GitHub.

---

## 🚀 Running the Application

Start the backend server:

```bash
cd server
npm run dev
```

The backend API is configured to run at:

```text
http://localhost:5000
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open the application:

```text
http://localhost:3000
```

---

## 🧪 Quality Checks

Run the following commands before committing changes.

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

These checks help identify TypeScript errors and production build issues.

---

## 🔒 Environment & Security

- Environment files are excluded from version control.
- Never expose API keys or database credentials in frontend code.
- Keep sensitive operations on the server.
- Use strong authentication secrets.
- Configure payment credentials securely.
- Use sandbox credentials while testing payment integration.

---

## 🗺️ Future Improvements

Potential areas for future development include:

- Real-time collection tracking.
- Interactive map-based collection management.
- Advanced recycling analytics.
- Automated operator assignment.
- Enhanced AI-powered waste classification.
- Mobile application support.
- More comprehensive notification workflows.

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