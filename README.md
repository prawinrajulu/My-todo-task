# Personal Work OS — Production Application

A modern, high-performance, dark-minimal **Personal Work OS** built for students and developers to manage academics, software engineering projects, bugs, career goals, and personal tasks.

---

## 🌟 Architecture & Features

- **Real Database-Backed Application**: Driven 100% by SQLite via Prisma ORM (`dev.db`). No fake static arrays or hardcoded mock data.
- **Secure Authentication & User Data Isolation**:
  - Email & password registration with `bcryptjs` password hashing.
  - Session authorization using HTTP-only JWT cookies (`workos_token`).
  - Strict database isolation (`userId = session.userId`) across all backend API endpoints.
- **Master List & Today System**:
  - Dynamically calculates overdue, today, and upcoming schedule tasks based on system dates.
- **Integrated Focus Mode**:
  - Active task focus bar with live timer, pause/resume, and real database `TimeEntry` duration logging.
- **Quick Capture Inbox**:
  - Fast task capture field to record thoughts instantly before assigning projects or deadlines.
- **Projects & Timeline**:
  - Custom project workspaces with progress percentages calculated directly from database records.
- **Accomplishment Reports**:
  - Aggregated weekly completed task counts, focus time logged, and project momentum.
- **Global Keyboard Navigation**:
  - `C` → Create Task Modal
  - `/` → Fuzzy Search Modal
  - `T` → Today Page
  - `I` → Inbox Page
  - `U` → Upcoming Timeline
  - `P` → Projects Workspace
  - `D` → Completed History
  - `R` → Reports & Analytics
  - `S` → System Settings

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 14+ (App Router with TypeScript) |
| **Styling** | Tailwind CSS (Dark Premium Minimal Design System) |
| **Database** | SQLite via Prisma ORM |
| **Auth & Security** | bcryptjs password hashing, JWT HTTP-only cookies |
| **Icons** | Lucide React |

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18.x or higher
- npm 9.x or higher

### 2. Environment Setup
Copy the example environment file:
```bash
cp .env.example .env
```

Ensure `.env` contains:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secure_random_jwt_secret_key_here"
```

### 3. Database Migration & Prisma Setup
Push the relational schema to SQLite:
```bash
npx prisma db push
```

Generate the Prisma Client:
```bash
npx prisma generate
```

### 4. Running Development Server
Start the Next.js development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Register a new user account to begin!

### 5. Production Build
Verify the production build:
```bash
npm run build
npm start
```
