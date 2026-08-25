# LabReserve

LabReserve is a full-stack laboratory equipment reservation and maintenance platform. Students can discover instruments, request conflict-free time slots, track approvals, and report faults. Administrators manage equipment, approve requests, and move maintenance tickets through resolution.

The project is intentionally built with a straightforward MERN architecture so every important line can be traced and defended in an entry-level SDE interview.

## What is included

- React 19 + Vite responsive client
- Node.js + Express REST API
- MongoDB + Mongoose models
- Access-token and rotating refresh-token authentication
- Student/admin role authorization
- Equipment create, read, update, delete operations
- Search and catalogue filters
- Booking creation with interval-overlap detection
- Admin approval/rejection and user cancellation
- Maintenance reporting and status workflow
- Multer validation and optional Cloudinary image storage
- Demo mode that works without a database
- Seed data, API tests, frontend tests, linting, and production build
- Architecture, API, study, interview, and resume documentation

## Fastest way to see the interface

```bash
npm install
npm run dev:demo
```

Open `http://127.0.0.1:5173`.

Demo credentials are already filled in. Use the **Student demo** and **Admin demo** buttons on the login screen to switch roles.

Demo mode runs entirely in browser memory. Refreshing the page restores the initial sample data.

## Run the complete MERN application

Requirements:

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

From this directory:

```powershell
Copy-Item .env.example .env
npm install
npm run seed
npm run dev
```

Open the client at `http://127.0.0.1:5173`. During development, Vite forwards
same-origin `/api` requests to the API at `http://127.0.0.1:5000`, avoiding
localhost/127.0.0.1 cookie and CORS mismatches.

Seeded accounts:

| Role | Email | Password |
|---|---|---|
| Student | `student@labreserve.dev` | `Student@123` |
| Administrator | `admin@labreserve.dev` | `Admin@123` |

> `npm run seed` clears the LabReserve users, equipment, bookings, and maintenance-ticket collections before inserting demo records. Use it only on a development database.

## Environment variables

Copy `.env.example` to `.env` and replace the JWT secrets before using the real backend.
On Windows, confirm the MongoDB service is running with
`Get-Service MongoDB`; start it with `Start-Service MongoDB` if necessary.

The client needs no environment variable for local development because it uses
the Vite `/api` proxy. If the frontend and API are deployed separately, copy
`client/.env.example` to `client/.env` and set `VITE_API_URL` to the deployed API URL.

Cloudinary is optional. Without Cloudinary credentials, administrators can provide an image URL. With the three Cloudinary values configured, the equipment form can upload JPEG, PNG, or WebP images up to 5 MB through Multer.

## Useful commands

```bash
npm run dev         # API and client together
npm run dev:demo    # client with in-memory demo API
npm run seed        # reset and seed the development database
npm test            # backend and frontend tests
npm run lint        # lint both workspaces
npm run build       # production client build
npm start           # production API process
```

## Folder map

```text
LabReserve/
├── client/
│   └── src/
│       ├── components/      reusable UI and booking dialog
│       ├── context/         authentication state
│       ├── pages/           route-level screens
│       ├── services/        real HTTP client and demo API
│       └── utils/           date helpers
├── server/
│   ├── src/
│   │   ├── controllers/     request/business logic
│   │   ├── middleware/      auth, roles, errors, uploads
│   │   ├── models/          Mongoose schemas
│   │   ├── routes/          endpoint definitions
│   │   ├── services/        booking and Cloudinary logic
│   │   └── utils/           errors, tokens, async wrapper
│   └── tests/
├── docs/
├── postman/
└── design/
```

## Verification status

- 12 backend tests pass, including an isolated MongoDB API workflow
- 3 frontend utility tests pass
- Client production build passes
- Client and server lint pass
- Browser-tested at desktop, 1536×960, and 390×844
- Browser-tested conflict rejection, successful booking, and admin approval

Start with [docs/COMPLETE_BEGINNER_WALKTHROUGH.md](docs/COMPLETE_BEGINNER_WALKTHROUGH.md), continue with the every-file [docs/COMPLETE_CODEBASE_STORY.md](docs/COMPLETE_CODEBASE_STORY.md), then use [docs/PROJECT_STUDY_GUIDE.md](docs/PROJECT_STUDY_GUIDE.md) for revision before presenting the project.
