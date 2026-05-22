# Team Task Manager

An enterprise-grade, high-performance, and visually stunning Full-Stack **Team Task Manager** SaaS platform designed with a modern obsidian-dark glassmorphic user interface. Inspired by top-tier collaboration tools like *Linear*, *Notion*, and *Trello*, it is built to empower teams with role-based access controls, interactive metrics visualization, and a drag-and-drop Kanban workflow.

---

## 🚀 Key Features

*   **Sleek Obsidian Interface**: Premium dark-mode glassmorphic theme powered by Tailwind CSS and smooth Framer Motion micro-animations.
*   **Role-Based Access Control (RBAC)**: Secure workspace separation:
    *   **Admins**: Full administrative rights—create, update, or delete projects; invite and allocate members; assign, edit, and delete tasks; monitor team workload and global analytics.
    *   **Members**: Focused execution scopes—view joined projects and members, track personal task lists, update task columns in real-time, and customize profile information.
*   **Interactive Kanban Board**: Dynamic HTML5 drag-and-drop workspace columns (*To Do*, *In Progress*, *Completed*) with responsive drop indicators, neon shadow outlines, and automatic backend REST API synchronization.
*   **KPI Metrics & Recharts Aggregations**: Glassmorphic widgets tracing totals, pending rates, and alarm-based overdue items alongside interactive Recharts graphs summarizing priority distributions and workflow density.
*   **Audit Activity Logging**: Comprehensive action auditing capturing system-wide modifications (e.g., card shifts, project updates) to feed real-time team timelines.
*   **Dynamic Assignee Refiltering**: Relational select checks that filter assignee options to show *only* the team members joined on the selected project.
*   **Self-Contained Database Auto-Seeder**: Automatic initial workspace seeding (pre-configured Admin and Member users, sample projects, tasks, and historical activities) for instant sandbox testing.

---

## 🛠️ Technology Stack

*   **Frontend**: React (Vite-powered SPA), Tailwind CSS, Framer Motion, Recharts, Lucide Icons, Axios, React Router.
*   **Backend**: Node.js, Express.js (REST APIs, CORS headers, Morgan logger).
*   **Database**: MongoDB with Mongoose Schema validation.
*   **Security & Authentication**: JWT bearer tokens, `bcryptjs` password hashing, role-authorization route controllers, field-level access middleware.
*   **Deployment**: Railway pre-configured structures.

---

## 📂 Project Structure

```text
team-task-manager/
├── client/                      # React SPA Frontend
│   ├── src/
│   │   ├── components/          # Sidebar, Navbar, ProtectedRoute, KanbanBoard, Modals
│   │   ├── context/             # AuthContext, ProjectContext, ToastContext
│   │   ├── pages/               # Dashboard, Projects, Tasks, Team, Profile, Onboarding Forms
│   │   ├── utils/               # Formatters and style helpers
│   │   ├── App.jsx              # Routing and Provider wrapping
│   │   ├── index.css            # Base stylesheet (glassmorphism details)
│   │   └── main.jsx             # Entry runner mounting React.StrictMode
│   ├── tailwind.config.js       # Tailored color system and neon shadows
│   ├── postcss.config.js
│   ├── vite.config.js           # Server configuration (Port 3000)
│   ├── package.json
│   └── index.html
├── server/                      # Node.js Express REST API
│   ├── src/
│   │   ├── config/              # db.js (mongoose), seeder.js (initial mock seed)
│   │   ├── controllers/         # authController, projectController, taskController, userController
│   │   ├── middleware/          # authMiddleware, roleMiddleware, errorMiddleware
│   │   ├── models/              # User, Project, Task, ActivityLog schemas
│   │   ├── routes/              # Express API endpoint maps
│   │   └── index.js             # Server bootstraps
│   ├── .env                     # Environmental values
│   ├── .env.example
│   └── package.json
└── README.md                    # Main Project Documentation
```

---

## 💻 Local Installation & Setup

Ensure you have **Node.js** (v16+) and **MongoDB** installed and running on your local machine.

### Step 1: Open Workspace in VS Code
Open the project directory inside VS Code to edit or run commands:
```bash
# Set active workspace
cd team-task-manager
```

### Step 2: Configure Environment Variables
Inside the `server/` directory, verify that the `.env` file (copied from `.env.example`) matches your environment settings:
```text
PORT=5000
MONGO_URI=mongodb://localhost:27017/team_task_manager
JWT_SECRET=supersecretteamtaskmanagerjwtkey2026
JWT_EXPIRES_IN=7d
```

### Step 3: Run the Backend Server
```bash
# Navigate to backend
cd server

# Install dependencies
npm install

# Boot server in development mode (hot-reloads via nodemon)
npm run dev
```
On boot, you should see the following logs verifying successful connections and auto-seeding:
```text
🚀 Server booted in development mode on port 5000
🚀 MongoDB Connected: localhost
🌱 Database is empty. Seeding initial dummy data...
✅ Created 4 Seed Users (1 Admin, 3 Members)
✅ Created 2 Seed Projects
✅ Created 8 Seed Tasks
✅ Created 7 Seed Activity Logs
🌱 Seeding process complete!
```

### Step 4: Run the React Frontend Client
Open a **new terminal tab** and execute:
```bash
# Navigate to client
cd client

# Install dependencies
npm install

# Start Vite server (Port 3000)
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Verification & Sandbox Testing

The database auto-seeder populates accounts pre-loaded with historical analytical workloads. Use these credentials to test role-based logic:

### 🔑 Test Credentials
1.  **Administrator Account (Owner)**:
    *   **Email**: `admin@team.com`
    *   **Password**: `password123`
2.  **Member Account (Developer)**:
    *   **Email**: `sarah@team.com`
    *   **Password**: `password123`

### 🧪 Verification Steps
1.  **Login**: Click the "Demo Seed Credentials" reference widgets at the bottom of the Login panel to instantly fill fields, and sign in.
2.  **Dashboard Analytics**: Observe Area and Donut graphs rendering metrics. Check out the "Workspace Activities" feed tracking who did what, and when.
3.  **Create Project (Admin only)**: Log in as the Admin (`admin@team.com`). Click "New Project" in the Sidebar or "Create Project" on the Projects tab, assign members, set deadlines, and save.
4.  **Drag and Drop Kanban**: Open the Tasks tab. Drag any task card between column Streams (*To Do*, *In Progress*, *Completed*). The database updates instantly on drop.
5.  **Profile Update**: Go to Profile, modify your name or password, save, and check the header to see your initials update.

---

## ☁️ Railway Production Deployment

This project structure is pre-configured to be deployed to **Railway** out-of-the-box.

### Option 1: Monorepo Deployment (Recommended)
1.  Push the entire project root (`team-task-manager/`) to a private GitHub repository.
2.  Create a **New Project** in your Railway dashboard and link your GitHub repository.
3.  Add two separate **Services** linking to the same repository:
    *   **Backend Service**:
        *   Root Directory: `server`
        *   Build Command: `npm install`
        *   Start Command: `npm start`
        *   Add Environment variables: `MONGO_URI` (provision a MongoDB Database service on Railway and link its url), `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT=5000`.
    *   **Frontend Service**:
        *   Root Directory: `client`
        *   Build Command: `npm install && npm run build`
        *   Start Command: `npx serve -s dist -l $PORT` (or configure automated static hosting)
4.  In `client/src/context/AuthContext.jsx`, ensure the `baseURL` for Axios calls is updated to point to your Railway Backend public domain URL!

---

## 📄 License & Integrity
Constructed as a premium template for agile development projects. Developed with complete documentation, validations, cascading data models, and clean separations of concerns.
