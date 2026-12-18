# CareerPilot AI

**Analyze • Prepare • Upskill • Get Hired**

CareerPilot AI is a full-stack MERN and Google Gemini GenAI career-preparation platform. It analyzes a candidate's PDF resume or self-description against any target job description to generate a role match score, skill-gap audit, tailored technical and behavioral interview questions, an interactive day-by-day preparation roadmap, and an ATS-friendly tailored resume PDF.

---

## Key Features

- **JWT Authentication & Token Blacklisting:** Secure registration, login, session verification, and logout with HTTP cookie-based JWTs and MongoDB token blacklisting.
- **Candidate & Account Profile (`/profile`):** Manage account credentials (`username`, `email`, password change) and candidate resume defaults (`fullName`, `phone`, `location`, `linkedin`, `github`, `portfolio`, `bio`). Saved bio can be reused with one click on the dashboard, and saved contact fields act as fallback metadata when exporting tailored resume PDFs.
- **AI Interview Strategy Builder (`/`):**
  - Paste a target job description (up to 5,000 characters, with a quick **Load sample JD** option).
  - Upload a PDF resume (drag-and-drop or file picker, up to 5 MB) and/or enter a quick self-description.
  - Top-right toast notifications for missing inputs or errors, plus a multi-step loading screen during AI generation.
  - Saved **Recent Interview Plans** grid for revisiting past reports.
- **Interactive Interview Workspace (`/interview/:interviewId`):**
  - **Technical & Behavioral Questions:** Expandable cards displaying each question's **Interviewer Intention** and **Model Answer**, with **Expand all / Collapse all** controls.
  - **Interactive Preparation Road Map:** Day-by-day study plan with checkable tasks and live completion tracking.
  - **Insights Sidebar:** Animated SVG circular **Role Match Score** gauge and **Skill Gaps** categorized by `high`, `medium`, and `low` severity.
- **ATS-Friendly Resume PDF Export:** Uses structured Gemini JSON output (`zod` + `zod-to-json-schema`) rendered into a clean serif HTML template and converted to an A4 PDF via Puppeteer (`resume_<interviewReportId>.pdf`).
- **Monochrome Obsidian UI:** High-contrast black (`#0a0a0a` / `#111111`) and crisp white (`#ffffff`) responsive design across desktop, tablet, and mobile viewports.

---

## Tech Stack

### Frontend
- **Framework:** React 19 (`react`, `react-dom`)
- **Routing:** React Router 7 (`react-router`)
- **HTTP Client:** Axios (`axios`)
- **Styling:** Sass (`sass`)
- **Tooling:** Vite 7 (`vite`, `@vitejs/plugin-react`), ESLint 9

### Backend
- **Runtime & Server:** Node.js, Express 5 (`express`)
- **Database:** MongoDB with Mongoose 9 (`mongoose`)
- **AI & Structured Outputs:** `@google/genai` (`gemini-3-flash-preview`), `zod`, `zod-to-json-schema`
- **PDF Parsing & Generation:** `pdf-parse` (`PDFParse`), `puppeteer`, `multer`
- **Auth & Security:** `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `cors`, `dotenv`

---

## Project Structure

```text
GenAI-Student-Job-Preparation/
├── Backend/
│   ├── server.js                          # Entry point (connects MongoDB, starts Express on port 3000)
│   ├── package.json
│   └── src/
│       ├── app.js                         # Express app, JSON/cookie/CORS middleware, route mounting
│       ├── config/
│       │   └── database.js                # Mongoose connection setup
│       ├── controllers/
│       │   ├── auth.controller.js         # Register, login, logout, get-me, update profile
│       │   └── interview.controller.js    # Generate report, fetch reports, export resume PDF
│       ├── middlewares/
│       │   ├── auth.middleware.js         # JWT cookie & blacklist verification
│       │   └── file.middleware.js         # Multer memory storage (5 MB limit)
│       ├── models/
│       │   ├── user.model.js              # User account & candidate profile schema
│       │   ├── blacklist.model.js         # Invalidated JWT tokens
│       │   └── interviewReport.model.js   # Interview report, questions, skill gaps & roadmap schema
│       ├── routes/
│       │   ├── auth.routes.js             # /api/auth routes
│       │   └── interview.routes.js        # /api/interview routes
│       └── services/
│           └── ai.service.js              # Gemini report generation, resume HTML template & Puppeteer PDF
└── Frontend/
    ├── index.html                         # App entry HTML, fonts & favicon
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   ├── favicon.png
    │   ├── logo-mark.png
    │   └── logo.jpg
    └── src/
        ├── App.jsx                        # AuthProvider, InterviewProvider & RouterProvider
        ├── app.routes.jsx                 # Route definitions (/login, /register, /, /profile, /interview/:interviewId)
        ├── main.jsx
        ├── style.scss                     # Global CSS tokens, typography & loader styles
        ├── style/
        │   └── button.scss
        ├── components/
        │   ├── LoadingScreen.jsx
        │   ├── Navbar.jsx / Navbar.scss
        │   └── Toast.jsx / Toast.scss     # Top-right monochrome popup notification
        └── features/
            ├── auth/
            │   ├── auth.context.jsx
            │   ├── auth.form.scss
            │   ├── components/Protected.jsx
            │   ├── hooks/useAuth.js
            │   ├── pages/
            │   │   ├── Login.jsx
            │   │   ├── Register.jsx
            │   │   └── Profile.jsx / Profile.scss
            │   └── services/auth.api.js
            └── interview/
                ├── interview.context.jsx
                ├── hooks/useInterview.js
                ├── pages/
                │   ├── Home.jsx
                │   └── Interview.jsx
                ├── services/interview.api.js
                └── style/
                    ├── home.scss
                    └── interview.scss
```

---

## API Endpoints

Base URL: `http://localhost:3000` (CORS configured for `http://localhost:5173` with `credentials: true`).

### Auth (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`username`, `email`, `password`) and set `token` cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`) and set `token` cookie |
| `GET` | `/api/auth/logout` | Public | Blacklist current JWT cookie and clear cookie |
| `GET` | `/api/auth/get-me` | Private | Fetch logged-in user and saved profile fields |
| `PUT` | `/api/auth/profile` | Private | Update profile details, credentials, and optional password |

### Interview (`/api/interview`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/interview/` | Private | Generate interview report from `jobDescription`, optional `resume` PDF (`multipart/form-data`), and/or `selfDescription` |
| `GET` | `/api/interview/` | Private | Get all saved interview reports for the logged-in user |
| `GET` | `/api/interview/report/:interviewId` | Private | Get full interview report details by ID |
| `POST` | `/api/interview/resume/pdf/:interviewReportId` | Private | Generate and download a tailored ATS resume PDF for the report |

---

## Environment Setup

Create `Backend/.env` with the following variables:

```env
MONGO_URI=mongodb://127.0.0.1:27017/GenAi
JWT_SECRET=your_jwt_secret_here
GOOGLE_GENAI_API_KEY=your_google_genai_api_key_here
```

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** running locally (default `mongodb://127.0.0.1:27017/GenAi`) or a reachable MongoDB connection string
- **Google Gemini API Key** for `@google/genai`

---

## Installation & Running Locally

### 1. Install Dependencies
```bash
cd Backend
npm install

cd ../Frontend
npm install
```

### 2. Start the Backend Server
```bash
cd Backend
npm run dev
```
Runs `nodemon server.js` on `http://localhost:3000`.

### 3. Start the Frontend Dev Server
```bash
cd Frontend
npm run dev
```
Runs Vite on `http://localhost:5173`.

### 4. Production Build & Lint (Frontend)
```bash
cd Frontend
npm run build
npm run lint
```

---

## Frontend Routes

| Path | Access | Page |
| :--- | :--- | :--- |
| `/login` | Public | User sign-in page |
| `/register` | Public | New account registration page |
| `/` | Protected | Strategy builder dashboard & recent interview plans |
| `/profile` | Protected | Account & candidate resume profile editor |
| `/interview/:interviewId` | Protected | Full interview strategy report & resume PDF export |
