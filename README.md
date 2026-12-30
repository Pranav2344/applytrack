# ApplyTrack — Job & Internship Application Tracker

A clean, full-stack **MERN** application (`MongoDB`, `Express.js`, `React.js`, `Node.js`) built for the **Frigga Cloud Labs — Software Developer Intern** assessment.

Applying to multiple companies makes it easy to lose track of assessment deadlines, recruiter emails, interview notes, and follow-up dates. **ApplyTrack** solves that with one simple dashboard to manage every application from **Saved → Applied → Assessment → Interview → Offer / Rejected**.

---

## Features

- **Dashboard (`/`)**
  - Summary KPIs: Total Applications, Active Pipeline (Assessments & Interviews), Response Rate, and Due Follow-ups.
  - Pipeline breakdown bar chart across all 6 stages.
  - **Upcoming Reminders** panel listing applications needing follow-up in the next 7 days (or overdue).
- **Applications Table (`/applications`)**
  - Search by company, role, or location.
  - Filter by stage, job type (`internship`, `full-time`, `contract`), and priority (`high`, `medium`, `low`).
  - Sort by recently updated, follow-up date, company name, or oldest first.
  - Update an application's stage **inline** directly from the table.
  - **Add Application** modal with validation.
- **Application Detail & Notes (`/applications/:id`)**
  - Edit company, role, stage, priority, salary/stipend, location, contact name/email, job posting link, and follow-up date.
  - Timestamped **Notes & Prep Log** (add and delete notes).
  - Delete application with confirmation.
- **Validation & Error Handling**
  - Input validation with **Zod** on all write endpoints (required fields, valid URL, valid email, valid date).
  - Centralized Express error middleware returning clean JSON errors (`400`, `404`, `500`).

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router v7, Lucide Icons, custom CSS
- **Backend:** Node.js (ES Modules), Express.js, Zod, CORS, Morgan
- **Database:** MongoDB with Mongoose ODM (supports `USE_MEMORY_DB=true` for zero-setup demos)
- **Testing:** Node built-in test runner (`node:test` + `assert/strict`)

---

## Project Structure

```text
applytrack/
├── package.json
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js                            # Express app & routes
│   │   ├── server.js                         # DB connect & HTTP server
│   │   ├── config/db.js                      # Mongoose connection helper
│   │   ├── models/Application.js             # Application + embedded notes schema
│   │   ├── validators/applicationSchemas.js  # Zod validation rules
│   │   ├── middleware/errorHandler.js        # Centralized error handling
│   │   ├── controllers/applicationController.js
│   │   ├── routes/applications.js
│   │   └── utils/
│   │       ├── seedData.js                   # Sample applications
│   │       └── seed.js                       # CLI seed script
│   └── tests/api.test.js                     # Integration tests (8 tests)
└── client/
    ├── index.html
    ├── vite.config.js                        # Proxy /api -> localhost:5000
    └── src/
        ├── api.js                            # Fetch API helper
        ├── index.css
        ├── main.jsx
        ├── App.jsx
        ├── utils/format.js
        ├── components/
        │   ├── Badges.jsx
        │   └── Modal.jsx
        └── pages/
            ├── DashboardPage.jsx
            ├── ApplicationsPage.jsx
            └── ApplicationDetailPage.jsx
```

---

## REST API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/applications/summary` | Dashboard counts, response rate & upcoming follow-ups |
| `GET` | `/api/applications` | List applications (`?search=&status=&type=&priority=&sort=`) |
| `GET` | `/api/applications/:id` | Get one application |
| `POST` | `/api/applications` | Create a new application |
| `PATCH` | `/api/applications/:id` | Update application fields or stage |
| `DELETE` | `/api/applications/:id` | Delete an application |
| `POST` | `/api/applications/:id/notes` | Add a note to an application |
| `DELETE` | `/api/applications/:id/notes/:noteId` | Delete a note |

---

## Setup & Run Locally

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment
```bash
cp server/.env.example server/.env
```
- Use your local/Atlas `MONGODB_URI` with `USE_MEMORY_DB=false`, **or**
- Set `USE_MEMORY_DB=true` to launch with an in-memory MongoDB preloaded with sample applications.

### 3. Seed sample data (optional when using persistent MongoDB)
```bash
npm run seed
```

### 4. Start backend & frontend
```bash
# Terminal 1 (API on http://localhost:5000)
npm run dev:server

# Terminal 2 (UI on http://localhost:5173)
npm run dev:client
```

### 5. Run tests & production build
```bash
npm run test:server
npm run build:client
```

---

## Testing & Known Limitations

- **Verified:** 8/8 backend API integration tests pass against MongoDB, covering CRUD, Zod validation, search/stage filtering, notes add/delete, and dashboard summary/reminder calculations. Frontend builds cleanly with `vite build`.
- **Known Limitations:** Single-user workspace (no authentication yet), no email/push reminder notifications (reminders are displayed in-app), and pagination is not yet added for very large application lists.

---

## AI Development Experience — Code0 (CodeZero) VS Code Extension

Installed **CodeZero AI IDE (`frigga.code0`, v1.2.9)** from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and opened this `applytrack` workspace in VS Code:

1. **Workspace Setup & Extension Discovery:** Installed `frigga.code0` inside VS Code and opened `applytrack`. Explored the extension's integrated workspace tabs (`Git Tree`, `Chat`, `Functions`, `Tasks`, `Graph`) and local-first architecture documentation.
2. **Initial Repository Indexing State (Friction Observed):** Upon opening `applytrack`, the Files sidebar displayed `not indexed by CodeZero` with an option to add/index the repository manually before graph/function metadata is populated.
3. **Chat Provider Connection Check (Friction Observed):** When opening the **Chat** tab, CodeZero displayed: *"CodeZero's tools are not connected, so nothing will be sent. Claude Code was still connecting to CodeZero when asked. Press Retry in a moment."* Independently verified that CodeZero supports switching to a free **OpenRouter** API key or other local CLI agents (`claude`, `codex`, `copilot`, `cursor-agent`) when a CLI provider is not yet connected.
4. **Independent Verification of Implementation:** Independently verified the Express API and MongoDB integration by running `npm run test:server` (8/8 tests passing against MongoDB 7.0.24 via `mongodb-memory-server`) and `npm run build:client` (`vite build` succeeding with 0 errors).

*(Optional follow-up: once OpenRouter or a local CLI agent is connected in CodeZero Settings, additional chat/graph exploration sessions can be appended here.)*

---

## Author

**Pranav Sarwade**  
Frigga Cloud Labs — Software Developer Intern Assessment
