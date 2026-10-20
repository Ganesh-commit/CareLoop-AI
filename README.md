# 🌿 CareLoop AI — An Agentic Care Coordination Assistant

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![OpenAI SDK](https://img.shields.io/badge/OpenAI_SDK-412991?style=flat-square&logo=openai&logoColor=white)](https://platform.openai.com/)
[![MCP Ready](https://img.shields.io/badge/MCP-Compatible-emerald?style=flat-square)](https://modelcontextprotocol.io/)

CareLoop AI is a full-stack, hackathon-ready agentic care coordination platform designed to help families and care teams organize everyday non-clinical caregiving responsibilities in one shared workspace.

Caregivers frequently juggle appointments, groceries, meal logistics, household safety checks, medication reminders, and shift handoffs through fragmented text threads and calls. This leads to confusion about task ownership, missed deadlines, and caregiver burnout. CareLoop AI consolidates these operations into an intuitive dashboard and deploys an **agentic LLM assistant with allowlisted tools** to inspect real care data, propose workload-balanced assignments, and draft daily executive briefings—all with explicit human-in-the-loop confirmation before consequential state changes are made.

> 🛡️ **Non-Clinical Caregiving Boundary:** CareLoop AI is purpose-built for non-clinical care coordination and operational scheduling. It does **not** perform medical diagnosis, prescribe medications, or provide clinical medical advice.

---

## 🌟 Key Application Features

### 1. Unified Care Dashboard
- **Live KPI Stat Cards:** Track Active Tasks, Pending Duties, Overdue Items, Upcoming Appointments, and Care Team Coverage.
- **Daily Executive AI Briefing:** Highlights recorded facts (completed items, active tasks) paired with actionable AI recommendations.
- **Scheduling Conflicts & Coverage Warnings:** Immediate visual alerts for double-booked caregivers or unassigned urgent tasks.
- **Pending Proposal Drawer:** Real-time visibility into AI-suggested changes awaiting human approval.

### 2. Task Management & Workload Balancing
- **Granular Categories:** Medication Logistics, Nutrition & Meals, Mobility & Walking, Household Safety, Transportation, Hygiene & Routine, Social & Cognitive, and Care Coordination.
- **Priority & Status Tracking:** Low, Medium, High, and Urgent priorities across Pending, In Progress, Completed, and Cancelled statuses.
- **Multi-parameter Filtering:** Search by keyword, filter by status, priority, category, or assigned caregiver.
- **Full Role Permissions:** Organization Admins and Coordinators can create, assign, and delete tasks; Caregivers can update task statuses and log completion notes.

### 3. Scheduling & Appointments
- **Multi-View Agenda:** Agenda list, today's schedule, and 7-day calendar views.
- **Caregiver Conflict Detection:** Backend algorithmic check prevents double-booking the same caregiver across overlapping time windows.
- **Transportation Logistics:** Track vehicle transport requirements, doctor/provider details, and caregiver escort assignments.

### 4. Structured Shift Handoffs
- **Shift Transition Workflow:** Incoming and outgoing caregivers securely record shift hours, non-clinical well-being observations (mood, appetite, mobility stiffness, fluid intake), and transferred tasks.
- **Review & Acknowledge Mechanism:** Receiving caregivers or coordinators review shift notes and sign off with acknowledgement comments, recorded in the audit log.

### 5. Agentic AI Assistant & Tool Calling
- **Allowlisted Function Calling:** Controlled tools: `list_tasks`, `get_appointments`, `get_caregiver_workload`, `get_handoffs`, `get_activity_history`, `propose_task_creation`, and `propose_task_assignment`.
- **Human-in-the-Loop Confirmation:** Read-only queries answer immediately. Consequential actions (creating tasks, reassigning duties) generate a structured **Action Proposal**. The proposal renders in the chat UI requiring explicit **"Confirm & Apply Changes"** click before any database mutation occurs.
- **OpenAI SDK Integration:** Utilizes the official OpenAI JavaScript SDK with configurable model identifier (`OPENAI_MODEL=gpt-4o-mini`).
- **Zero-Credential Demo Agent Fallback:** If `OPENAI_API_KEY` is not present, the assistant runs an honest, intelligent local simulation utilizing the real backend tools and in-memory data, clearly labeling demo responses without faking external API connectivity.

### 6. Model Context Protocol (MCP) Server
- Modular MCP server (`npm run mcp`) exposing CareLoop AI tools over the standard stdio protocol for external agentic pipelines, Claude Desktop, and Alexa+ hackathon track integrations.

### 7. Immutable Activity History & Notifications
- **Audit Trail:** Append-only event history logging actor, entity modified, timestamp, and human-readable summary.
- **In-App Notifications:** Real notification badges for new assignments, handoff reviews, and schedule alerts with unread count.

---

## 🏗️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, TypeScript, Tailwind CSS, Lucide Icons, Date-fns |
| **Backend** | Node.js (v24), Express.js, TypeScript, tsx watch |
| **Database** | MongoDB / Mongoose with In-Memory Demo Store fallback |
| **AI / Agent** | Official OpenAI JavaScript SDK (`openai`), Zod Argument Validation |
| **Protocol** | `@modelcontextprotocol/sdk` for MCP compatibility |
| **Security** | Helmet, CORS, bcryptjs password hashing, JWT sessions, express-rate-limit |
| **Testing** | Vitest, Supertest (17 automated unit and integration tests) |

---

## ⚡ Zero-Credential Demo Mode

CareLoop AI runs out-of-the-box **without requiring MongoDB, cloud credentials, or an OpenAI API key**.

When `DEMO_MODE=true` is set (default in `.env`):
1. An **in-memory demo store** pre-loads realistic care records for recipient **Eleanor Vance (age 79)**.
2. The AI assistant uses intelligent rule-based intent matching to execute the exact same allowlisted tools against real store data.
3. A prominent top banner clearly indicates that Demo Sandbox Mode is active.
4. **1-Click Demo Login** is available on the login screen to switch between three personas:

| Persona | Role | Email | Password |
| :--- | :--- | :--- | :--- |
| **Dr. Sarah Jenkins** | Organization Admin (Guardian) | `admin@careloop.local` | `Password123!` |
| **Marcus Chen** | Care Coordinator (Shift Lead) | `coordinator@careloop.local` | `Password123!` |
| **Maya Patel** | Caregiver (Morning Routine Lead) | `caregiver1@careloop.local` | `Password123!` |
| **David Rodriguez** | Caregiver (Transport & Evening) | `caregiver2@careloop.local` | `Password123!` |

*(Demo credentials do not grant admin access in production mode).*

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- **Node.js** (v18 or higher recommended; developed on Node v24)
- **npm** (v9 or higher)

### 1. Clone & Install Dependencies
```bash
# Clone the repository
git clone https://github.com/your-org/careloop-ai.git
cd careloop-ai

# Install root, backend, and frontend dependencies
npm run install:all
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the backend and frontend folders (or use the pre-configured defaults):
```bash
# Backend configuration
cp backend/.env.example backend/.env

# Frontend configuration
cp frontend/.env.example frontend/.env
```

### 3. Run Backend Automated Tests
Verify all 17 unit and integration tests pass:
```bash
npm run test
```
*(Tests cover authentication, role permissions, task CRUD, date validation, scheduling conflicts, handoffs, and AI proposal confirmation).*

### 4. Seed the Database
```bash
npm run seed
```
*(Populates either connected MongoDB or resets the in-memory demo repository with pristine sample data).*

### 5. Launch Application Locally
Run backend and frontend concurrently:
```bash
npm run dev
```

- **Frontend Application:** [http://localhost:5173](http://localhost:5173)
- **Backend API Server:** [http://localhost:5000](http://localhost:5000)
- **API Health & Diagnostics:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🔑 Production Credentials Configuration

To switch from Demo Mode to Production with persistent MongoDB and live OpenAI LLM tool calling:

1. In `backend/.env`:
```env
# Disable demo mode
DEMO_MODE=false

# Configure your MongoDB Atlas or Local connection URI
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/careloop?retryWrites=true&w=majority

# Provide your OpenAI API Key
OPENAI_API_KEY=sk-proj-your-actual-openai-api-key-here
OPENAI_MODEL=gpt-4o-mini

# Secure JWT secret in production
JWT_SECRET=your_secure_32_character_random_string_here
```
2. Restart the backend server (`npm run dev:backend`).
3. Visit the **Settings** page in the application to inspect the live **Environment & Integration Diagnostics** panel confirming database and LLM connectivity.

---

## 🤖 MCP (Model Context Protocol) Integration

To run the CareLoop AI MCP Server for external agents or Alexa+ workflows:
```bash
npm --prefix backend run mcp
```
The server exposes tools over stdio:
- `list_tasks`
- `get_appointments`
- `get_caregiver_workload`
- `get_handoffs`
- `get_activity_history`
- `propose_task_creation`
- `propose_task_assignment`

---

## 📁 Project Directory Structure

```
careloop-ai/
├── backend/
│   ├── src/
│   │   ├── ai/               # OpenAI SDK, tools registry, proposals, daily summary
│   │   ├── config/           # Database, environment, and demo configuration
│   │   ├── controllers/      # Auth, Tasks, Appointments, Handoffs, Team, AI, etc.
│   │   ├── data/             # In-memory demo data repository
│   │   ├── mcp/              # Model Context Protocol stdio server
│   │   ├── middleware/       # Auth, role check, org isolation, error handling
│   │   ├── models/           # Mongoose schemas (Task, User, Appointment, etc.)
│   │   ├── routes/           # Express router endpoints
│   │   ├── seeds/            # Repeatable database seed script
│   │   ├── services/         # Storage abstraction (Mongo + In-Memory)
│   │   ├── tests/            # Vitest backend integration test suite
│   │   ├── types/            # Shared TypeScript domain interfaces
│   │   ├── validators/       # Zod schemas for request validation
│   │   ├── app.ts            # Express application setup
│   │   └── index.ts          # Server entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/       # Badges, modals, cards, layout, task/schedule components
│   │   ├── context/          # AuthContext, NotificationContext
│   │   ├── pages/            # Dashboard, Tasks, Schedule, Team, Handoffs, AI, etc.
│   │   ├── services/         # API fetch client
│   │   ├── types/            # TypeScript frontend domain models
│   │   ├── App.tsx           # Navigation and authenticated layout shell
│   │   ├── main.tsx          # React DOM entry point
│   │   └── index.css         # Tailwind directives and typography
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── .env.example
├── package.json              # Monorepo development scripts
├── .env.example              # Root environment template
├── .gitignore
└── README.md
```

---

## 🧪 Verification & QA Summary

- **Automated Tests:** 17 Vitest tests passing (`backend/src/tests/backend.test.ts`).
- **TypeScript Compilation:** Strict check passes (`npm run build` succeeds on both backend and frontend).
- **Security Check:** Role-based access control, organization isolation, and input validation verified.
- **Seeding:** Verified against both live MongoDB and in-memory demo store.

---

## 📄 License

This project is licensed under the MIT License. Built for hackathon demonstration. Non-clinical use only.
