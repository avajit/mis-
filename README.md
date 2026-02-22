# School Management Information System (MIS)

A comprehensive, role-based School Management System designed to handle academics, attendance, user records, and assignments interactively.

## 🚀 Key Features

*   **Role-Based Access Control (RBAC)**: Distinct dashboards and permissions for Principals, Teachers, and Students.
*   **Academic Calendar**: Centralized calendar for tracking holidays, events, exams, and vacations across the school.
*   **Attendance Tracking**: Teachers can mark class attendance, while students can view their attendance history and download professional PDF reports.
*   **Study Materials Hub**: Teachers can easily upload and categorize study links/documents for students per subject.
*   **Result Management**: Streamlined entry and tracking of student exam results and teacher remarks.
*   **User Management**: Principals can perform full CRUD operations on Student and Teacher records with strict data validation.

## 💻 Tech Stack

*   **Frontend**: React, Vite, Tailwind CSS, TypeScript, `lucide-react` (Icons).
*   **Backend**: Node.js, Express, TypeScript, Zod (Validation), `pdfkit` (Report generation).
*   **Database**: MongoDB, Mongoose ORM.
*   **Monorepo Tooling**: npm workspaces.

---

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed on your local machine:
1.  **Node.js**: v18.0.0 or higher ([Download here](https://nodejs.org/))
2.  **MongoDB**: A running local MongoDB instance or a MongoDB Atlas connection URI ([Download here](https://www.mongodb.com/try/download/community))
3.  **Git**: For version control.

---

## ⚙️ Installation & Setup

Follow these steps to get the project running locally.

### 1. Clone the Repository
```bash
git clone https://github.com/avajit/mis-.git
cd mis-
```

### 2. Install Dependencies
This project uses npm workspaces to manage both frontend and backend packages simultaneously.
```bash
npm install
```

### 3. Environment Variable Setup
You must configure the environment variables for both the backend and frontend.

**Backend Configuration:**
1. Navigate to the backend folder: `cd packages/backend`
2. Create your environment file: `cp .env.example .env` (or rename the file manually).
3. Open `packages/backend/.env` and ensure the values match your setup:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/school_mis
   JWT_SECRET=your_super_secret_jwt_key_here
   NODE_ENV=development
   ```

**Frontend Configuration:**
1. Navigate to the frontend folder: `cd ../frontend` (or `cd packages/frontend` from root).
2. Create your environment file: `cp .env.example .env`.
3. Open `packages/frontend/.env` and ensure the API URL points to your backend:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### 4. Database Seeding (Important)
Before running the application for the first time, you need to populate the database with initial roles, classes, teachers, and sample students. 

From the root directory, run the seed script:
```bash
cd packages/backend
npm run seed
```
*Note: Make sure your MongoDB instance is actively running before executing this command.*

### 5. Running the Application
Return to the root directory (`school-management/`) and start both the backend and frontend simultaneously. The best way is to open two separate terminal windows.

**Terminal 1 (Backend):**
```bash
cd packages/backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd packages/frontend
npm run dev
```

The frontend will start at **http://localhost:3000** (or another port if 3000 is occupied).

---

## 🔐 Demo Credentials

Use these credentials to explore the different role-based views after seeding the database.

**Principal / Admin:**
*   **Email:** `principal@school.com`
*   **Password:** `password123`

**Teacher:**
*   **Email:** `teacher1@school.com` 
*   **Password:** `password123`

**Student:**
*   **Email:** `student10_1@school.com`
*   **Password:** `password123`

*(All initial seeded accounts use `password123`)*

---

## 📁 Project Structure

```text
├── packages/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── controllers/  # Request handlers
│   │   │   ├── models/       # Mongoose Schemas (User, Student, Teacher, Event)
│   │   │   ├── routes/       # Express route definitions
│   │   │   ├── services/     # Business logic & DB calls
│   │   │   ├── scripts/      # Seeding scripts
│   │   │   └── server.ts     # Express initialization
│   │   └── package.json
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── components/   # Reusable UI elements & Layouts (Sidebar, Modals)
│   │   │   ├── pages/        # Main views (Attendance, Calendar, Dashboard)
│   │   │   ├── context/      # React Context (Auth State)
│   │   │   └── services/     # Axios API calls
│   │   └── package.json
├── package.json              # Root workspace definition
└── README.md
```

## 📝 License
This project is open-source and ready for customization.
