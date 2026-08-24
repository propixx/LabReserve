# LabReserve: The Complete Codebase Story

> A baby-language, file-by-file guide to the actual code, the complete data journeys, the database design, the interview questions, and the honest limitations.

This is the **master study document** for LabReserve. It is deliberately detailed, but it is not meant to be memorised word for word. Your goal is to develop a mental movie of what happens when somebody clicks a button.

---

## How to use this guide without forgetting it

Use three passes.

### Pass 1 — watch the movie

Read Parts 1–4 without opening the code. Understand the characters and the direction in which data travels.

### Pass 2 — walk beside the data

For every file in Parts 5–8:

1. Open the real file beside this guide.
2. Find each function mentioned here.
3. Say what enters the function.
4. Say what the function changes.
5. Say what it returns or sends.

### Pass 3 — prove ownership

Do the exercises in Part 14. If you can change the project, break it, read the error, and repair it, the code is no longer a mysterious copied object.

### The golden rule

Do not try to remember punctuation. Remember responsibilities and journeys:

```text
Who called me?
What data did I receive?
What did I check or change?
Who do I call next?
What do I return?
```

---

# Part 1 — The laboratory-campus memory story

Imagine LabReserve as a real research campus.

| Code concept | Campus character |
|---|---|
| Browser | The visitor standing at the reception desk |
| React component | A screen or form the visitor can see |
| React state | The receptionist's temporary notepad |
| React Router | The campus direction board |
| Auth Context | The central office that remembers the visitor's identity badge |
| API client | The courier carrying forms between buildings |
| HTTP request | A labelled form carried by the courier |
| Express route | The directory telling the courier which office to visit |
| Middleware | Security desks the form must pass through |
| Controller | The officer responsible for one operation |
| Service | A reusable rulebook or specialist |
| Mongoose model | The official shape of a database record |
| MongoDB | The permanent records archive |
| JSON response | The receipt carried back to reception |
| React rerender | The screen updating after the receipt arrives |

When a student books a microscope, remember this movie:

```text
Student fills BookingModal
        ↓
React stores the typing in state
        ↓
api.js packages it as POST /api/bookings
        ↓
bookingRoutes sends it through authentication
        ↓
bookingController checks the request
        ↓
bookingService applies time and overlap rules
        ↓
Booking model writes to MongoDB
        ↓
Express returns JSON with HTTP 201
        ↓
React closes the modal and reloads visible data
```

That single path contains almost the entire MERN idea.

---

# Part 2 — What the product actually does

LabReserve manages shared laboratory instruments.

## Student/researcher abilities

- Register and log in.
- Browse and filter equipment.
- Request a future time slot.
- See pending and approved bookings.
- Cancel an eligible booking.
- Report an equipment problem.
- Follow the maintenance status of their own reports.

## Administrator abilities

- Everything needed to view the system.
- Create, edit, and delete equipment under business restrictions.
- Upload equipment images.
- Review pending reservations.
- Reject or approve a request.
- View all maintenance tickets.
- Move tickets through `open → in_progress → resolved`.

## The central business rule

Two active reservations for the same equipment must not overlap.

```text
Existing booking: 10:00 ─────────── 12:00
New request:              11:00 ─────────── 13:00
Decision: reject with HTTP 409 Conflict
```

Adjacent bookings are allowed:

```text
Existing booking: 10:00 ─────────── 12:00
New request:                              12:00 ───── 14:00
Decision: allowed
```

## What it deliberately is not

The project is not:

- a microservice system;
- a real-time WebSocket application;
- a payment platform;
- a distributed lock service;
- a production-grade high-contention scheduler;
- a Redux demonstration;
- a Docker/Kubernetes project.

This controlled scope is useful in an entry-level interview: the important paths remain traceable.

---

# Part 3 — The complete file tree

Generated dependency directories such as `node_modules/`, compiled `dist/`, and coverage output are intentionally omitted. You do not study generated dependency source code for this interview.

```text
LabReserve/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
│
├── client/
│   ├── .env.demo
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── styles.css
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── services/
│       │   ├── api.js
│       │   └── mockApi.js
│       ├── utils/
│       │   ├── date.js
│       │   └── date.test.js
│       ├── components/
│       │   ├── AppShell.jsx
│       │   ├── BookingModal.jsx
│       │   ├── EmptyState.jsx
│       │   ├── EquipmentThumb.jsx
│       │   ├── Modal.jsx
│       │   ├── PageHeader.jsx
│       │   └── StatusBadge.jsx
│       └── pages/
│           ├── LoginPage.jsx
│           ├── RegisterPage.jsx
│           ├── DashboardPage.jsx
│           ├── EquipmentPage.jsx
│           ├── BookingsPage.jsx
│           ├── AdminBookingsPage.jsx
│           └── MaintenancePage.jsx
│
├── server/
│   ├── eslint.config.js
│   ├── package.json
│   ├── tests/
│   │   ├── health.test.js
│   │   ├── bookingService.test.js
│   │   └── api.integration.test.js
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── seed.js
│       ├── config/
│       │   └── db.js
│       ├── utils/
│       │   ├── ApiError.js
│       │   ├── asyncHandler.js
│       │   └── tokens.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── error.js
│       │   └── upload.js
│       ├── models/
│       │   ├── User.js
│       │   ├── Equipment.js
│       │   ├── Booking.js
│       │   └── MaintenanceTicket.js
│       ├── services/
│       │   ├── bookingService.js
│       │   └── cloudinary.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── equipmentController.js
│       │   ├── bookingController.js
│       │   ├── maintenanceController.js
│       │   └── dashboardController.js
│       └── routes/
│           ├── authRoutes.js
│           ├── equipmentRoutes.js
│           ├── bookingRoutes.js
│           ├── maintenanceRoutes.js
│           └── dashboardRoutes.js
│
├── postman/
│   └── LabReserve.postman_collection.json
├── design/
│   ├── DESIGN_SYSTEM.md
│   └── labreserve-dashboard-concept.png
└── docs/
    ├── API.md
    ├── ARCHITECTURE.md
    ├── COMPLETE_BEGINNER_WALKTHROUGH.md
    ├── COMPLETE_CODEBASE_STORY.md
    ├── INTERVIEW_DEFENSE.md
    ├── PROJECT_STUDY_GUIDE.md
    ├── RESUME_BULLETS.md
    └── qa/
        ├── dashboard-desktop.png
        └── dashboard-mobile.png
```

## The folders in one sentence each

- `client/`: code that executes in the user's browser.
- `server/`: code that executes in Node.js on the API machine.
- `postman/`: saved example API requests.
- `design/`: the visual reference and design decisions.
- `docs/`: explanations, API reference, interview notes, and evidence.

---

# Part 4 — The four layers and the direction of dependency

```text
Pages/components
      ↓
Frontend API client
      ↓ HTTP
Routes → middleware → controllers
                         ↓
                    services/models
                         ↓
                      MongoDB
```

The arrows matter. A Mongoose model should not import a React page. A route should not contain a giant page of business logic. Each layer has a smaller responsibility.

## Frontend rendering layer

Files in `client/src/pages` and `client/src/components` decide what the user sees and what happens when they click.

## Frontend communication layer

`client/src/services/api.js` is the shared courier. It knows the API base URL, token header, cookies, JSON conversion, refresh retry, and demo switch.

## Backend HTTP layer

Routes match method + URL. Middleware performs reusable checks. Controllers coordinate a use case and send the response.

## Data/business layer

Services hold reusable rules. Models describe stored records and communicate with MongoDB.

---

# Part 5 — Root files: how the whole repository is operated

## `package.json` — the master remote control

The root package declares npm workspaces:

```json
"workspaces": ["client", "server"]
```

This means one repository manages two JavaScript packages.

Important scripts:

| Command | Actual action |
|---|---|
| `npm run dev` | Starts API and browser client together using `concurrently` |
| `npm run dev:demo` | Starts only the browser client with fake in-memory data |
| `npm run build` | Produces the optimized frontend bundle |
| `npm test` | Runs server tests, then client tests |
| `npm run lint` | Checks client and server code quality rules |
| `npm run seed` | Clears development collections and inserts demo records |
| `npm start` | Starts the production-style API process |

`private: true` prevents accidental publication to the public npm registry. `engines.node >= 20` documents the supported runtime.

Interview sentence:

> I used npm workspaces so the React client and Express server share one repository and root-level commands.

## `package-lock.json` — the dependency receipt

This generated file records exact dependency versions and dependency trees. `package.json` describes acceptable version ranges; the lock file makes installations reproducible.

Do not manually edit or study its thousands of lines. Commit it so another machine installs the same resolved packages.

## `.env.example` — the configuration menu

It documents environment variables without containing real secrets.

### Server variables

- `PORT`: API listening port.
- `NODE_ENV`: development, test, or production behavior.
- `CLIENT_ORIGIN`: exact frontend origin permitted by CORS.
- `MONGODB_URI`: database address.
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`: signing secrets.
- token TTL variables: lifetime of both token types.
- `LAB_TIME_ZONE`: timezone used by booking-hour validation.
- Cloudinary values: optional image service credentials.

### Client variables

- `VITE_API_URL`: URL used by browser requests.
- `VITE_DEMO_MODE`: switches between real HTTP and in-browser fake API.

Vite exposes only variables prefixed with `VITE_` to browser code. Anything exposed to the browser must be treated as public.

## `.gitignore` — the “do not commit” list

It excludes:

- downloaded dependencies;
- builds and coverage;
- real `.env` secrets;
- logs;
- temporary uploads and browser-test output.

The exception `!.env.example` keeps the safe template tracked.

## `README.md` — the repository front door

The README explains the product, features, setup commands, demo credentials, environment configuration, folder map, and verification status. A recruiter should be able to run the project without reading internal source code.

README is not implementation. If README and code disagree, code behavior is the truth and the README should be corrected.

---

# Part 6 — Client boot files: how React appears on screen

## `client/package.json`

Runtime libraries:

- `react` and `react-dom`: component rendering.
- `react-router-dom`: URL-based page selection.
- `lucide-react`: icons.

Development tools:

- Vite: dev server and production build.
- Vitest: frontend tests.
- ESLint plus React plugins: static checks.

The package uses ES modules through `"type": "module"`, enabling `import`/`export` syntax.

## `client/vite.config.js`

```javascript
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: "127.0.0.1" },
  preview: { port: 4173, host: "127.0.0.1" }
});
```

- The React plugin transforms JSX and enables React development behavior.
- The development server uses `127.0.0.1:5173`.
- `vite preview` serves a built version at port 4173.

## `client/eslint.config.js`

This is a machine-readable rulebook. It:

- ignores generated `dist`;
- enables recommended JavaScript rules;
- checks React hook dependencies;
- checks Vite fast-refresh compatibility;
- reports unused variables with limited naming exceptions.

ESLint is not a test runner. It finds suspicious code patterns before execution.

## `client/.env.demo`

Vite loads this file when started with `--mode demo`.

```text
VITE_DEMO_MODE=true
```

That one value makes `api.js` use `mockApi.js` instead of `fetch`.

## `client/index.html` — the empty stage

Important lines:

```html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

The HTML contains an empty stage named `root`. `main.jsx` mounts the entire React application inside it.

The viewport meta tag makes responsive layouts use the device width. The description and title help browser metadata; they do not implement application logic.

## `client/src/main.jsx` — the electrical main switch

Execution begins here.

```jsx
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
```

Read outside inward:

1. Find the HTML `root`.
2. Create a React rendering root.
3. `StrictMode` performs extra development checks.
4. `BrowserRouter` makes URL routing available below it.
5. `AuthProvider` makes authentication data available below it.
6. `App` chooses the visible route.

Why the wrapper order matters: `App` uses both routing and authentication, so it must be inside both providers.

## `client/src/App.jsx` — the campus direction board

### `ProtectedRoute`

This component receives `children` and an optional `admin` flag.

```jsx
if (loading) return loadingScreen;
if (!user) return <Navigate to="/login" />;
if (admin && user.role !== "admin") return <Navigate to="/dashboard" />;
return children;
```

The order is deliberate:

1. Wait until session restoration finishes.
2. Redirect anonymous visitors.
3. Redirect non-admin users from an admin page.
4. Otherwise render the page.

This is a user-interface guard, not the true security boundary. An attacker can bypass React and call an API directly; server authorization remains mandatory.

### Route structure

- `/login` and `/register` render without `AppShell`.
- Protected pages are children of the layout route.
- `AppShell` renders navigation and an `<Outlet />`; the selected child page appears at the outlet.
- `/approvals` receives an additional admin guard.
- Unknown URLs redirect to `/dashboard`.

Interview question: Why use `replace` in redirects?

It replaces the current history entry, reducing awkward back-button loops to a forbidden or transitional route.

---

# Part 7 — Authentication and frontend communication

## `client/src/context/AuthContext.jsx` — the identity office

This file prevents every page from independently managing login state.

### Stored state

```javascript
const [user, setUser] = useState(null);
const [loading, setLoading] = useState(true);
```

- `user = null` means no active user is known.
- `loading = true` means the app is still checking whether a refresh session exists.

### Session restoration effect

On the first mount it sends `POST /auth/refresh`.

If successful:

- save the new access token;
- store the returned public user;
- allow protected pages to render.

If unsuccessful:

- remove any old access token;
- keep `user` null.

Finally, `loading` becomes false in either case.

### `login`, `register`, and `logout`

All are wrapped in `useCallback`, giving consumers stable function identities.

- `login` calls the API, stores token and user.
- `register` does the same after account creation.
- `logout` asks the server to invalidate refresh state, but still clears local state if the request fails.

### Context value

`useMemo` creates the shared object:

```javascript
{ user, loading, login, register, logout, isDemoMode }
```

`useAuth()` reads it and throws a helpful error if called outside the provider.

Important concept: Context shares state; it does not itself authenticate the user. Server-issued tokens and backend middleware do that.

## `client/src/services/api.js` — the intelligent courier

This is one of the five most important files.

### Module-level values

```javascript
const API_URL = ...;
const DEMO_MODE = ...;
let accessToken = sessionStorage.getItem(...) || "";
let refreshPromise = null;
```

- API URL comes from environment configuration.
- Demo mode is fixed at build/start time.
- Access token survives page reloads in the same browser tab through `sessionStorage`.
- `refreshPromise` ensures several simultaneous failed requests share one refresh operation instead of creating a refresh storm.

### `setAccessToken`

It updates both the in-memory variable and `sessionStorage`. Passing an empty value removes the storage entry.

### `parseResponse`

It attempts to parse JSON. For non-2xx responses, it creates a normal JavaScript `Error` enriched with HTTP status and details. Pages can therefore use:

```javascript
catch (error) {
  setError(error.message);
}
```

### `refreshSession`

It posts to `/auth/refresh` with `credentials: "include"`, allowing the browser to send the HTTP-only cookie. When the response returns, it stores the new access token.

The refresh cookie is inaccessible to frontend JavaScript by design. JavaScript does not read it; the browser automatically attaches it to an allowed request.

### `request(path, options, retry)`

This is the central request algorithm:

```text
Choose method
→ if demo, call mockRequest
→ detect FormData versus JSON
→ build headers
→ add Bearer access token when present
→ include cookies
→ fetch
→ on eligible 401, refresh once and retry once
→ otherwise parse response
```

Why detect `FormData`? The browser must generate its multipart boundary. Manually forcing `Content-Type: application/json` would break file upload.

Why retry only once? An unlimited retry could create an infinite loop when the refresh session is invalid.

### `api` convenience object

It converts readable calls such as:

```javascript
api.get("/equipment")
api.post("/bookings", body)
api.patch("/maintenance/id", body)
api.delete("/equipment/id")
```

into `request` calls with the correct method.

### Security tradeoff

The access token is in `sessionStorage`, so malicious JavaScript introduced through XSS could read it. The longer-lived refresh token is protected as an HTTP-only cookie. Short access lifetime, safe rendering practices, Helmet, and input discipline reduce—but do not magically eliminate—web risk.

## `client/src/services/mockApi.js` — the rehearsal stage

Demo mode imitates the API in browser memory.

### Fake database

Arrays hold users, equipment, bookings, and tickets. `future()` creates dates relative to today. `crypto.randomUUID()` creates demo IDs.

### `mockRequest`

It receives the same `path`, `method`, and `body` shape as the real request helper, pauses briefly to imitate network latency, then matches known routes using conditionals.

Examples:

- Login chooses the admin demo when the email starts with `admin`.
- Equipment GET filters the in-memory array.
- Booking POST performs the same strict overlap calculation.
- Maintenance PATCH replaces the matching ticket object.

### Honest boundary

Demo mode has no real password validation, database, JWT verification, or persistent storage. It is a UI demonstration fallback. The real backend and integration tests prove the server implementation.

---

# Part 8 — Reusable React components

## `AppShell.jsx` — the building around every protected page

Imports icons, React state, router helpers, and authentication.

### Navigation data

`mainLinks` is an array of route/label/icon descriptions. Mapping this data avoids copying nearly identical navigation JSX.

### Dynamic admin link

```javascript
const links = user.role === "admin"
  ? [...mainLinks, approvalsLink]
  : mainLinks;
```

This controls visibility only. Backend `authorize("admin")` controls actual permission.

### Mobile state

`mobileOpen` adds/removes a CSS class for the drawer. The backdrop and close buttons set it to false.

### Logout

`handleLogout` awaits shared context logout, then navigates to login.

### `<Outlet />`

The sidebar and top bar remain constant. React Router inserts the selected nested page into the outlet.

Small honest detail: the top “global search” field and notification bell are visual elements only; they are not connected to application state or APIs.

## `BookingModal.jsx` — the booking form

Props:

- `equipment`: the selected instrument.
- `onClose`: parent callback to close the dialog.
- `onBooked`: parent callback after success.

State:

- `form`: start, end, purpose.
- `submitting`: prevents repeated submissions and changes button text.
- `error`: displays server/client validation problems.

`update(event)` uses the input `name` as a dynamic key while preserving other fields.

`submit(event)`:

1. Prevents browser page reload.
2. Clears previous error.
3. Checks that end is after start for quick feedback.
4. Converts local input strings into ISO timestamps.
5. Sends `POST /bookings`.
6. Calls the parent's success function.
7. Displays any request error.
8. Always resets `submitting` in `finally`.

Frontend validation improves experience. Backend validation is still required because HTTP clients can bypass the UI.

## `Modal.jsx` — reusable dialog behavior

It closes through:

- the X button;
- clicking the dark backdrop itself;
- pressing Escape.

The effect registers a keyboard listener and returns cleanup. Without cleanup, closed modals would leave old listeners attached.

Accessibility properties identify it as a modal dialog and connect the heading through `aria-labelledby`.

## `EquipmentThumb.jsx`

Attempts to show an image. If the URL fails, `onError` flips local `failed` state and the component renders a microscope icon instead.

This is graceful degradation: one broken external image should not break the row.

## `StatusBadge.jsx`

Converts underscores to spaces and creates a semantic CSS class such as `status-in_progress`. CSS selects the class to choose the colored dot.

## `PageHeader.jsx`

A tiny presentational component for consistent title, description, and optional action button.

## `EmptyState.jsx`

Shows an inbox icon, title, and explanation when a list is empty.

Minor code detail: `BookingsPage` passes an `icon` prop once, but `EmptyState` currently ignores custom icons and always uses `Inbox`. This is harmless but could be improved.

---

# Part 9 — React pages: what each screen remembers and does

## `LoginPage.jsx`

### Its job

Collect credentials, ask Auth Context to log in, and navigate to the dashboard.

### Local state

- `form`: email/password typed into controlled inputs.
- `error`: the message shown after failure.
- `submitting`: disables the button and shows progress.

If `user` already exists, the page immediately returns `<Navigate>` instead of showing login again.

`submit` prevents ordinary form submission, awaits `login(form)`, then navigates. The page does not know how JWTs work; that responsibility belongs to Auth Context and `api.js`.

In demo mode, buttons only replace the form with known demo credentials. The real server still validates credentials outside demo mode.

## `RegisterPage.jsx`

Very similar to login, but the form contains name, email, department, and password. `update` uses `event.target.name` so one handler manages several inputs.

The browser checks `minLength=8`, while the server independently checks the same minimum. Repeating critical validation on the server is necessary.

## `DashboardPage.jsx` — the busiest screen

This page combines catalogue search, booking creation, upcoming booking, and maintenance summary.

### State groups

| State | Meaning |
|---|---|
| `equipment` | Rows currently displayed |
| `summary` | Upcoming bookings and open maintenance tickets |
| `filterOptions` | Distinct categories and laboratories from the API |
| `filters` | Values currently typed/selected |
| `appliedFilters` | Values actually used by the latest search |
| `selected` | Equipment whose booking modal is open |
| `notice` | Success/cancellation message |
| `loading` | Whether data is being fetched |

Why both `filters` and `appliedFilters`? Typing changes the form without immediately requesting data. Submitting copies the draft filters into applied filters, which changes `load` and triggers the effect.

### `load`

It builds a query string from non-empty filters and launches three independent requests in parallel:

```javascript
Promise.all([
  api.get("/equipment?..."),
  api.get("/dashboard/summary"),
  api.get("/equipment/filters")
]);
```

Parallel work reduces total waiting compared with awaiting each sequentially.

`useCallback` ties the function to `appliedFilters`; `useEffect` calls it after mount and when the callback changes.

### Derived upcoming booking

The API sorts upcoming bookings, so the first array item is the nearest. `useMemo` derives that item.

### Booking/cancellation callbacks

- Successful booking closes the modal, shows notice, and reloads.
- Cancellation patches the relevant booking, shows notice, and reloads.

### Rendering

The same equipment is presented as a table on desktop and compact cards on mobile. CSS decides which representation is visible.

Honest limitation: the footer currently displays page 1 with disabled previous/next buttons even though the backend supports page parameters. Full frontend pagination is future work.

## `EquipmentPage.jsx`

### Student view

Students search the catalogue and open `BookingModal` for operational equipment.

### Admin view

Admins see add, edit, and delete actions. One form is reused for both create and edit.

### Important state

- `items`: fetched catalogue.
- `search`: search input.
- `selected`: booking target.
- `showCreate`: whether entity modal is open.
- `editing`: existing equipment object or null.
- `form`: equipment fields.
- `file`: selected browser `File` object.

### `openEdit` and `closeForm`

`openEdit` fills the form using existing item fields. `closeForm` resets every related piece of state so old values/errors do not leak into the next opening.

### `submit`

It creates `FormData` because a request may contain both text and an image. Text fields are appended, then the optional file is appended under the exact field name `image` expected by Multer.

The method and URL depend on `editing`:

```text
editing exists → PATCH /equipment/:id
editing null   → POST /equipment
```

### Delete

The browser confirmation prevents easy accidental clicks. The API remains responsible for the real rule that equipment with future active bookings cannot be deleted.

Small behavior detail: because `load` depends on `search` and an effect depends on `load`, changing the search field currently fetches as the user types. A production polish could debounce it.

## `BookingsPage.jsx`

Fetches `/bookings/mine`, then filters locally between upcoming and history.

Upcoming means:

- booking end is not in the past; and
- status is pending or approved.

History includes completed, cancelled, or rejected records.

The cancel button appears only if:

- status is pending/approved; and
- start time is still in the future.

The server checks these rules again.

## `AdminBookingsPage.jsx`

Backend authorization ensures only admins can fetch `/bookings`. The page filters the returned list into pending, approved, or all.

`review(booking, status)` sends:

```http
PATCH /api/bookings/:id/review
```

with either approved or rejected. A conflict discovered during approval is caught and displayed as a notice.

The current UI sends no review note, although the backend model/controller support one. Adding a note input is a useful personal modification.

## `MaintenancePage.jsx`

Loads tickets and equipment in parallel. Equipment populates the issue-report dropdown.

Both roles may create a report. Students see only their tickets because the server filters by `reportedBy`; admins see all tickets.

Admins receive a status dropdown. Changing it immediately patches the ticket. Backend logic also synchronizes equipment status:

```text
ticket in_progress → equipment maintenance
ticket resolved    → equipment operational
```

The UI does not itself update equipment status. It asks the server to change the workflow, and the server enforces the relationship.

## `client/src/utils/date.js`

Centralizes date presentation and input preparation.

- `formatDate`: locale-aware date.
- `formatTime`: locale-aware clock time.
- `formatDateTime`: combines both.
- `toLocalInputValue`: adjusts for timezone offset and returns the shape required by `datetime-local`.
- `defaultBookingWindow`: tomorrow from 10:00 to 12:00.

Why adjust before `toISOString()`? ISO is UTC, while `datetime-local` expects a local-looking string without a timezone suffix.

## `client/src/utils/date.test.js`

Vitest confirms:

- default duration is two hours;
- displayed date contains the expected year;
- local input follows `YYYY-MM-DDTHH:mm`.

These are small unit tests: they test helpers without rendering React or contacting an API.

## `client/src/styles.css` — the visual language

The stylesheet is large because it owns the complete visual system.

### Main regions

1. Root typography, colors, radius, and shadow variables.
2. Browser normalization and focus styles.
3. Spinner/loading animation.
4. Desktop application shell, sidebar, top bar.
5. Dashboard filters, tables, rail panels.
6. Buttons, inputs, statuses, and reusable components.
7. Modal and form layouts.
8. Catalogue, booking, and ticket rows.
9. Authentication split-screen layout.
10. Responsive breakpoints.

CSS variables such as `--navy`, `--teal`, and `--danger` prevent repeated magic colors and keep meaning consistent.

Responsive stages:

- below 1380 px: dashboard rail moves beneath main table;
- below 900 px: sidebar becomes a drawer and rows simplify;
- below 680 px: mobile bottom navigation and mobile equipment cards appear;
- reduced-motion preference nearly disables animation.

CSS does not protect routes or validate data. It controls presentation.

---

# Part 10 — Server boot and infrastructure files

## `server/package.json`

### Runtime packages

| Package | Job |
|---|---|
| Express | HTTP routing and middleware |
| Mongoose | MongoDB schemas and queries |
| bcryptjs | Password/refresh-token hashing |
| jsonwebtoken | JWT signing and verification |
| cookie-parser | Puts cookies in `req.cookies` |
| cors | Controls permitted browser origins |
| helmet | Safer HTTP response headers |
| express-rate-limit | Limits auth request frequency |
| morgan | Development request logging |
| multer | Parses multipart file uploads |
| cloudinary | Uploads/removes image assets |
| dotenv | Loads environment values |

### Test packages

- `supertest`: sends fake HTTP requests directly to Express.
- `mongodb-memory-server`: launches an isolated temporary MongoDB for integration tests.

`node --test` uses Node's built-in test runner. `node --watch` restarts development server when files change.

## `server/eslint.config.js`

Enables modern module syntax and declares Node globals such as `process`, `Buffer`, and `console`. Unused arguments prefixed with `_` are permitted, which is why middleware can name `_req` or `_next` to show required-but-unused parameters.

## `server/src/config/db.js`

`connectDatabase(uri)`:

1. Uses the supplied URI or environment URI.
2. Throws immediately if missing.
3. enables strict query behavior.
4. awaits `mongoose.connect`.
5. returns the active connection.

`disconnectDatabase()` closes it. Both production startup and tests reuse these functions.

## `server/src/server.js` — start accepting traffic

```text
Load environment
→ connect MongoDB
→ listen on port
→ register shutdown handlers
```

Database connection happens before `app.listen`; the server avoids accepting normal traffic while unable to access its database.

On SIGINT/SIGTERM, it stops accepting requests, disconnects MongoDB, and exits. This is graceful shutdown.

Why separate `server.js` from `app.js`? Tests import the Express app without opening a real network port or automatically connecting to a production database.

## `server/src/app.js` — assemble the Express pipeline

`createApp()` builds and returns an Express application.

### Global middleware order

Order matters because requests move top to bottom.

1. Disable `x-powered-by` information.
2. Helmet adds security-related headers.
3. CORS allows the configured frontend and credentials.
4. JSON and URL-encoded parsers create `req.body` with 1 MB limits.
5. Cookie parser creates `req.cookies`.
6. Morgan logs requests outside tests.

### Health endpoint

`GET /api/health` returns a tiny status object. Monitoring/deployment can verify the process responds without invoking a feature controller.

### Mounted routers

```javascript
app.use("/api/auth", authRouter);
app.use("/api/equipment", equipmentRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/maintenance", maintenanceRouter);
app.use("/api/dashboard", dashboardRouter);
```

Auth routes additionally receive rate limiting.

### Final middleware

After every valid route:

- `notFound` converts an unmatched URL into `ApiError(404)`.
- `errorHandler` converts all passed/thrown errors into consistent JSON.

Error middleware must appear last so earlier layers can forward errors into it.

## `server/src/seed.js` — resettable sample universe

This development script:

1. Connects to MongoDB.
2. Deletes existing LabReserve records.
3. Creates admin/student users and hashes their passwords.
4. Inserts six equipment documents.
5. Inserts approved and pending sample bookings.
6. Inserts a maintenance ticket.
7. Prints credentials and disconnects.

The outer `.catch` logs failure, disconnects, and exits non-zero.

Danger to remember: seeding is destructive for the configured database. Never point the seed command at production data.

---

# Part 11 — Utilities and middleware: the reusable machinery

## `server/src/utils/ApiError.js`

A custom error carrying:

- normal `Error` message/stack;
- HTTP `statusCode`;
- optional structured `details`.

Controllers can write:

```javascript
throw new ApiError(409, "That time overlaps an existing reservation");
```

without manually forming a response in every branch.

## `server/src/utils/asyncHandler.js`

Express calls route handlers, but asynchronous failures must reach error middleware.

```javascript
export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};
```

It converts the handler's returned value to a promise and forwards a rejection through `next(error)`.

Without it, every async route would repeat `try/catch(next)`.

## `server/src/utils/tokens.js`

Provides four operations:

- sign short access token;
- sign long refresh token;
- verify access token;
- verify refresh token.

JWT payloads:

```text
Access:  sub=user ID, role=user role
Refresh: sub=user ID, type=refresh
```

`sub` is the standard “subject” claim. Tokens are signed, not encrypted. Anybody holding a JWT may decode its payload; signature verification proves it was not altered using an unknown secret.

Development fallback secrets keep local experiments running but must never be relied upon in production. Production requires strong environment secrets.

## `server/src/middleware/auth.js`

### `authenticate`

```text
Read Authorization header
→ split into scheme and token
→ require Bearer
→ verify signature and expiry
→ load current user by payload.sub
→ attach user to req.user
→ next()
```

Loading the user means deletion is respected and authorization uses the current database role, not only the possibly stale role claim in the token.

### `authorize(...roles)`

This is a middleware factory. Calling `authorize("admin")` returns middleware configured with the allowed role list.

It expects authentication to have already attached `req.user`. Missing/incorrect role produces HTTP 403.

Remember:

- 401 = identity missing/invalid.
- 403 = identity known, action forbidden.

## `server/src/middleware/error.js`

### `notFound`

Creates a 404 containing method and original URL, then forwards it.

### `errorHandler`

Starts with fields on the error, then recognizes special error families:

- Mongoose validation → 400 plus messages.
- Mongoose cast failure, such as malformed ObjectId → 400.
- Mongo duplicate-key code 11000 → 409.
- Multer error, including file size → 400.

Unexpected server errors are logged outside tests. Client always receives:

```json
{
  "success": false,
  "error": {
    "message": "...",
    "details": "optional"
  }
}
```

Consistent shapes simplify frontend error handling.

## `server/src/middleware/upload.js`

Multer uses memory storage, so `req.file.buffer` holds uploaded bytes temporarily.

Guards:

- maximum 5 MB;
- MIME type must be JPEG, PNG, or WebP.

The route calls `.single("image")`, so the frontend must use exactly `image` as the multipart field name.

Memory storage is convenient for streaming to Cloudinary but should retain strict size limits to protect server memory.

---

# Part 12 — MongoDB models: the official record forms

## First understand four words

- **Collection:** a group of MongoDB documents, similar to a table conceptually.
- **Schema:** Mongoose definition of fields, types, defaults, validation, and indexes.
- **Model:** the object used to query/create documents, such as `Booking.find()`.
- **Document:** one record returned/created through a model.

## Data relationship map

```text
User ───── creates ─────> Equipment
  │                          │
  └──── requests ─────> Booking <──── concerns ──── Equipment
  │                          │
  └──── reports ──────> MaintenanceTicket ───────── Equipment

Admin User <──── reviewedBy ─── Booking
```

References are stored as ObjectIds. `populate()` replaces selected IDs with related document fields in the returned result.

## `server/src/models/User.js`

### Fields

| Field | Important behavior |
|---|---|
| `name` | required, trimmed, max 80 |
| `email` | required, unique, lowercase, trimmed, indexed |
| `passwordHash` | required and excluded from ordinary queries |
| `role` | student/admin enum, defaults to student |
| `department` | optional string |
| `refreshTokenHash` | hidden by default; current refresh-session verifier |

`timestamps: true` automatically adds `createdAt` and `updatedAt`.

### Instance methods

`setPassword(password)` hashes with bcrypt cost 12 and stores the hash.

`comparePassword(password)` asks bcrypt whether plaintext matches the stored hash.

`toPublicJSON()` returns only safe fields. It prevents controllers from accidentally returning password/refresh data.

Why `select: false` if we already use public JSON? Defense in depth. Hidden fields are not fetched by ordinary queries unless explicitly requested.

Session design tradeoff: one `refreshTokenHash` per user means a new login replaces the previously valid refresh token. That simplifies revocation but does not support independent simultaneous-device sessions.

## `server/src/models/Equipment.js`

### Identity and search fields

Name, category, laboratory, room, description, and status describe an instrument. Status is restricted to operational, maintenance, or unavailable.

### Image fields

- `imageUrl`: URL shown in the browser.
- `imagePublicId`: Cloudinary identifier used for deletion/replacement.

MongoDB does not store the actual uploaded image bytes.

### Embedded `bookingRules`

```javascript
bookingRules: {
  openingHour: 8,
  closingHour: 20,
  maxDurationHours: 4
}
```

These rules belong tightly to one equipment item, are small, and are normally read with it, so embedding is reasonable.

### `createdBy`

References the admin user who added the item.

### Indexes

Individual common-filter fields are indexed. A text index also exists across name/category/lab/description.

Current controller search uses escaped regular expressions instead of Mongo `$text`, so the text index is not currently driving that search. This is an honest optimization opportunity.

## `server/src/models/Booking.js`

### References

- `equipment`: booked instrument.
- `user`: requester.
- `reviewedBy`: admin reviewer or null.

### Time and purpose

`startTime` and `endTime` are dates. `purpose` is required and capped at 250 characters.

### State machine

```text
              ┌── approved ── cancelled
pending ──────┤
              └── rejected

pending can also be cancelled by its owner/admin
```

The schema enum prevents arbitrary status strings, while controllers enforce allowed transitions.

### Compound index

```javascript
{ equipment: 1, startTime: 1, endTime: 1, status: 1 }
```

It supports common conflict-search dimensions. An index is not itself an overlap lock or business rule.

### Pre-validation hook

Before validation, it rejects `endTime <= startTime`. Service validation gives a friendly earlier error; schema validation provides another safety layer.

## `server/src/models/MaintenanceTicket.js`

References equipment and reporting user. Stores title, description, priority, status, optional resolution note, and resolution time.

Ticket state:

```text
open → in_progress → resolved
```

The controller currently allows an admin to choose any listed status rather than enforcing only adjacent transitions.

## Reference versus embed: the interview explanation

Bookings and tickets reference equipment/users because those entities have independent lives, are queried separately, and may be shared across many records.

`bookingRules` is embedded because it is small and belongs exclusively to one equipment document.

MongoDB permits both approaches; the correct choice depends on access patterns and lifecycle, not a rule that everything must be embedded.

---

# Part 13 — Services: reusable domain specialists

## `server/src/services/bookingService.js`

This is the most important database/business-rule file.

### `buildOverlapQuery(input)`

Returns a plain MongoDB filter; it does not execute the query.

```javascript
{
  equipment: equipmentId,
  status: { $in: statuses },
  startTime: { $lt: requestedEnd },
  endTime: { $gt: requestedStart }
}
```

The mathematics:

```text
Intervals overlap exactly when:
existing.start < requested.end
AND
existing.end > requested.start
```

Why not test only equal starts? A booking may begin earlier and extend into the requested interval.

Why strict `<` and `>`? If one interval ends exactly when another begins, there is no positive-duration intersection.

`statuses` defaults to pending + approved. Cancelled/rejected records should not block availability.

`excludeBookingId` adds `_id: { $ne: ... }`, useful during approval so the booking does not conflict with itself.

### `hourInTimeZone`

Uses `Intl.DateTimeFormat` with the configured lab timezone to extract an hour. This avoids treating server machine timezone as the lab timezone.

Known precision limitation: it extracts only the hour. With closing hour 20, an end such as 20:30 has hour 20 and may pass. A stronger validator would compare full local minutes.

### `findBookingConflict`

Executes `findOne` using the constructed query. The optional injected model improves testability.

### `validateBookingWindow`

Returns an error-message string or `null`.

Checks in order:

1. Parseable dates.
2. Start not in past.
3. End after start.
4. Duration within equipment limit.
5. Start/end inside operating hours.

It returns instead of throwing so it stays a plain reusable rule function. Controller converts a returned message into `ApiError(400)`.

## `server/src/services/cloudinary.js`

### Configuration check

All three Cloudinary environment values must exist.

### `uploadImageBuffer(file)`

- No file → return null.
- File but no Cloudinary configuration → throw 503 and tell user to provide URL instead.
- Configure SDK.
- Create an upload stream targeting `labreserve/equipment`.
- Limit transformation to 900×700 rather than enlarge.
- End stream with Multer's memory buffer.
- Resolve secure URL and public ID.

The Promise wrapper turns Cloudinary's callback/stream API into an `await`-friendly function.

### `removeImage(publicId)`

Does nothing when no public ID/config exists. Otherwise tells Cloudinary to destroy the old asset.

Why keep this logic outside controller? Upload/delete behavior is reusable infrastructure and would clutter equipment business flow.

---

# Part 14 — Routes: the API directory board

A route combines:

```text
HTTP method + relative path + ordered handlers
```

The full URL equals the mount prefix in `app.js` plus the path here.

## `authRoutes.js`

| Method | Full URL | Handler chain |
|---|---|---|
| POST | `/api/auth/register` | `register` |
| POST | `/api/auth/login` | `login` |
| POST | `/api/auth/refresh` | `refresh` |
| POST | `/api/auth/logout` | `logout` |
| GET | `/api/auth/me` | `authenticate → me` |

Controllers are wrapped with `asyncHandler`; `authenticate` is already wrapped at definition.

## `equipmentRoutes.js`

`equipmentRouter.use(authenticate)` protects every route declared afterward.

Order detail: `/filters` must appear before `/:id`; otherwise Express could interpret `filters` as an equipment ID.

Admin mutation chain:

```text
authenticate (router-wide)
→ authorize admin
→ Multer parse one image
→ controller
```

Authorization occurs before upload parsing, saving work for forbidden users.

## `bookingRoutes.js`

All booking routes require authentication.

- Students/admins: mine, create, cancel (subject to ownership rule).
- Admin only: list all and review.

Route parameter `:id` becomes `req.params.id`.

## `maintenanceRoutes.js`

Authenticated users list/create. Only admins patch ticket status.

Role-specific list visibility is decided inside controller because both roles share one route but receive differently filtered data.

## `dashboardRoutes.js`

One authenticated summary endpoint. It packages several small datasets so the dashboard does not need many feature-specific requests.

---

# Part 15 — Controllers: the officers who execute use cases

## `authController.js`

### Cookie options

- `httpOnly`: browser JavaScript cannot read refresh token.
- `secure` in production: cookie travels only over HTTPS.
- `sameSite: lax`: reduces cross-site sending.
- seven-day max age.
- path `/api/auth`: cookie is sent only to auth paths, reducing exposure.

When frontend/backend are deployed on different sites, production may require `SameSite=None; Secure` plus exact credentialed CORS.

### `issueSession(user, res)`

1. Signs a short access token.
2. Signs a long refresh token.
3. Hashes refresh token and stores the hash on user.
4. Sets raw refresh token in HTTP-only cookie.
5. Returns access token for JSON response.

Calling this during refresh rotates the refresh token: new raw token + new stored hash replace the old session value.

### `register`

```text
Read body
→ require fields and password length
→ normalize email
→ reject existing account
→ construct User
→ hash password
→ save
→ issue session
→ return public user + access token with 201
```

Registration never accepts a role from the public request, so users cannot self-register as admin.

### `login`

Explicitly selects hidden password/refresh fields, compares bcrypt, issues session, returns public user.

The generic “email or password incorrect” message avoids revealing which emails are registered.

### `refresh`

1. Read token from cookie or body.
2. Verify JWT signature and expiry.
3. Load user plus hidden hash.
4. Compare raw token against stored hash.
5. Issue a rotated session.

JWT validity alone is insufficient; database hash enables logout/revocation and rotation.

### `logout`

If cookie is valid, clears stored hash. Regardless of validity, clears browser cookie and returns success. Logout is designed to be safe/idempotent from the user's perspective.

### `me`

Returns the public `req.user` already loaded by authentication middleware.

## `bookingController.js`

`bookingPopulate` is a shared description of related fields safe/useful in booking responses.

### `createBooking`

```text
Validate required input
→ find equipment
→ require operational status
→ validate booking window
→ search overlap
→ create pending booking tied to req.user
→ populate related data
→ return 201
```

The user ID comes from verified `req.user`, not from request body, so a student cannot create a booking in another user's name.

### `listMyBookings`

Filters by `req.user._id`, sorts newest start first, and populates related fields.

### `listBookings`

Admin route supports optional status/equipment query filters and sorts chronological.

### `reviewBooking`

- Only accepts approved/rejected.
- Requires booking exists and is pending.
- On approval, checks for another approved overlap while excluding itself.
- Stores reviewer and optional note.

Why approval check only approved statuses? Several pending requests may theoretically compete, but only one should become approved. Creation currently blocks pending overlaps too, making it stricter at request time.

### `cancelBooking`

Allows owner or admin. Only active statuses may cancel, and not after start time.

Ownership uses Mongoose ObjectId `.equals()` rather than JavaScript `===`, because ObjectIds are objects.

## `equipmentController.js`

### `escapeRegex`

Escapes regex metacharacters in user search text. This prevents special characters from unexpectedly changing the regular expression and reduces regex-related problems.

### `listEquipment`

1. Normalizes page and clamps limit between 1 and 50.
2. Builds search/category/lab/status filter.
3. In parallel fetches page items and total count.
4. Uses `lean()` because returned records need no document methods/save.
5. For each item, finds earliest future approved booking and adds `nextAvailable`.
6. Returns items and pagination metadata.

Known semantic limitation: `nextAvailable` is currently the end of the earliest future approved booking, even when equipment is free before that booking. A richer availability calculation would consider “available now until X” and gaps.

Also, the per-item availability query creates an N+1 query pattern: one equipment query plus one booking query per displayed item. Aggregation or batched lookup could improve larger catalogues.

### `getEquipment`

Loads a single plain object or returns 404.

### `createEquipment`

Requires key text fields, uploads optional file, then creates equipment using uploaded URL or supplied URL. `createdBy` comes from authenticated admin.

### `updateEquipment`

Loads document, copies only an allow-list of fields, optionally replaces Cloudinary image (removing old one), saves, and returns updated record.

Allow-listing fields avoids blindly accepting sensitive/unexpected properties from the request body.

### `deleteEquipment`

Refuses deletion when a pending/approved future booking exists. Then removes Cloudinary image and document.

Historical bookings/tickets can still reference a deleted equipment ID after permissible deletion; production might use soft deletion or preserve referential history more deliberately.

### `equipmentFilters`

Uses `distinct` to fetch unique categories/laboratories in parallel and sorts them for dropdowns.

## `maintenanceController.js`

### `createTicket`

Validates fields, confirms equipment exists, creates a ticket tied to authenticated reporter, populates related data, returns 201.

### `listTickets`

Admin filter is empty; student filter restricts reporter. Optional status filter is added, results are newest first.

### `updateTicket`

Validates status, loads ticket, sets resolution fields, saves, then updates related equipment status for in-progress/resolved.

Honest consistency limitation: ticket save and equipment update are separate operations. A transaction would prevent partial completion if the second write fails.

## `dashboardController.js`

Builds role-dependent filters, then runs four independent operations through `Promise.all`:

- total equipment count;
- operational count;
- next five active future bookings;
- latest five unresolved tickets.

Students see their own bookings/tickets; admins see system-wide information.

The combined endpoint reduces browser round trips, although the dashboard also independently fetches catalogue/filter data.

---

# Part 16 — Complete end-to-end stories

These stories are your interview backbone. Practise them aloud.

## Story A: browser startup and session restoration

```text
index.html provides #root
→ main.jsx mounts React
→ BrowserRouter and AuthProvider wrap App
→ AuthProvider initially says loading=true
→ effect calls POST /auth/refresh
→ browser automatically sends refresh cookie
→ server verifies JWT + stored bcrypt hash
→ server rotates refresh token and returns access token + public user
→ AuthContext stores both frontend values
→ loading=false
→ ProtectedRoute renders AppShell and selected page
```

If refresh fails, the user becomes null and protected routes redirect to login.

## Story B: registration

```text
RegisterPage controlled inputs
→ AuthContext.register
→ api.post /auth/register
→ auth route
→ register controller
→ duplicate check
→ User.setPassword bcrypt hash
→ User.save
→ issueSession
→ HTTP-only refresh cookie + JSON access token
→ AuthContext stores public user/access token
→ navigate dashboard
```

Password characters are hidden while typing because the HTML input type is password. Password storage is protected because bcrypt stores a one-way hash. These are separate concepts.

## Story C: normal authenticated API request

```text
Page calls api.get
→ api.js reads access token
→ Authorization: Bearer token
→ route-wide authenticate
→ jwt.verify signature/expiry
→ User.findById(payload.sub)
→ req.user = user
→ controller runs
```

If access token is expired:

```text
API returns 401
→ api.js calls refresh once
→ stores new access token
→ retries original request once
```

## Story D: booking creation

```text
Book button sets selected equipment
→ BookingModal appears
→ controlled form records times/purpose
→ frontend validates end > start
→ converts local datetime to ISO
→ POST /api/bookings
→ authenticate middleware attaches user
→ createBooking validates body/equipment/status
→ bookingService validates dates, duration, hours
→ findOne with overlap query
→ on conflict: ApiError 409 → centralized JSON → modal error
→ otherwise Booking.create status=pending
→ populate equipment/user
→ HTTP 201
→ parent closes modal, shows notice, reloads
```

## Story E: approval

```text
Admin Approvals page GET /bookings
→ authenticate
→ authorize admin
→ listBookings
→ admin clicks approve
→ PATCH /bookings/:id/review
→ authenticate + authorize admin
→ require pending booking
→ recheck overlapping approved booking
→ save approved + reviewedBy
→ return populated record
→ page reloads
```

Why recheck? State may have changed since the request was created.

## Story F: equipment image upload

```text
Admin chooses File
→ EquipmentPage creates FormData
→ browser adds multipart boundary
→ api.js does not force JSON header
→ equipment route authenticates and authorizes
→ Multer validates type/size, stores memory buffer
→ req.file reaches controller
→ cloudinary service streams buffer
→ Cloudinary returns secure URL/public ID
→ Equipment model stores those strings
→ browser later requests image from Cloudinary URL
```

Multer is the upload parser; Cloudinary is the external file store; MongoDB stores metadata/links.

## Story G: maintenance workflow

```text
Student submits issue
→ POST /maintenance
→ authenticate
→ createTicket confirms equipment and stores reporter
→ status=open
→ admin changes status to in_progress
→ ticket saved + equipment becomes maintenance
→ admin changes status to resolved
→ resolvedAt set + equipment operational
```

## Story H: error journey

Suppose an invalid equipment ID is used.

```text
Mongoose throws CastError
→ asyncHandler catches rejected controller promise
→ next(error)
→ errorHandler identifies CastError
→ HTTP 400 consistent JSON
→ parseResponse creates JavaScript Error
→ page catch displays error.message
```

This is why centralized error handling spans both server and client.

## Story I: demo mode

```text
npm run dev:demo
→ Vite loads client/.env.demo
→ DEMO_MODE=true
→ request() calls mockRequest instead of fetch
→ arrays imitate collections
→ UI behaves interactively
→ page refresh rebuilds initial arrays
```

---

# Part 17 — REST API map

`Bearer` means an access token is required. `Admin` means authentication plus admin authorization.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Create student account/session |
| POST | `/api/auth/login` | Public | Verify credentials/session |
| POST | `/api/auth/refresh` | Refresh cookie/body | Rotate session |
| POST | `/api/auth/logout` | Cookie optional | Revoke/clear session |
| GET | `/api/auth/me` | Bearer | Return current user |
| GET | `/api/equipment` | Bearer | Search/filter/page equipment |
| GET | `/api/equipment/filters` | Bearer | Distinct category/lab values |
| GET | `/api/equipment/:id` | Bearer | One equipment record |
| POST | `/api/equipment` | Admin | Create, optionally upload image |
| PATCH | `/api/equipment/:id` | Admin | Update/replace image |
| DELETE | `/api/equipment/:id` | Admin | Delete if business rules allow |
| GET | `/api/bookings/mine` | Bearer | Current user's bookings |
| GET | `/api/bookings` | Admin | System bookings with filters |
| POST | `/api/bookings` | Bearer | Create pending request |
| PATCH | `/api/bookings/:id/review` | Admin | Approve/reject pending request |
| PATCH | `/api/bookings/:id/cancel` | Owner/admin | Cancel eligible request |
| GET | `/api/maintenance` | Bearer | Role-filtered tickets |
| POST | `/api/maintenance` | Bearer | Report issue |
| PATCH | `/api/maintenance/:id` | Admin | Change maintenance status |
| GET | `/api/dashboard/summary` | Bearer | Role-specific dashboard summary |

## Status codes to own

- `200 OK`: normal read/update success.
- `201 Created`: new account/equipment/booking/ticket.
- `400 Bad Request`: invalid fields/date/file/ObjectId.
- `401 Unauthorized`: missing/invalid/expired identity credential.
- `403 Forbidden`: known user lacks role/ownership permission.
- `404 Not Found`: resource/route absent.
- `409 Conflict`: duplicate email, overlap, forbidden state transition/deletion.
- `500 Internal Server Error`: unexpected failure.
- `502 Bad Gateway`: Cloudinary upload failed upstream.
- `503 Service Unavailable`: file requested but Cloudinary not configured.

---

# Part 18 — Tests: how the project proves behavior

## `server/tests/health.test.js`

Uses Supertest directly against exported `app`.

Test 1 expects health response and fields.

Test 2 calls an unknown route and proves the shared 404 error contract.

No real port is opened; Supertest can drive Express in-process.

## `server/tests/bookingService.test.js`

Pure unit tests verify:

- query contains strict interval operators;
- adjacent intervals do not overlap;
- excessive duration is rejected;
- valid future window returns null.

Why unit test this rule? The overlap condition is central, deterministic, and easy to test without HTTP/database setup.

## `server/tests/api.integration.test.js`

### Setup

- Set test secrets/environment.
- Start temporary MongoDB process.
- Connect Mongoose to temporary URI.
- Create admin test user.

### Workflow tests

Tests run a realistic sequence:

```text
student register
→ cookie-based refresh
→ admin login
→ admin creates equipment
→ student books
→ overlapping booking gets 409
→ admin approves
→ student reports maintenance
→ admin moves issue in progress and resolved
→ equipment returns operational
```

`request.agent(app)` remembers cookies between calls, which is necessary for refresh-token testing.

### Cleanup

Disconnect Mongoose and stop temporary MongoDB.

This is integration testing because HTTP routing, middleware, controllers, services, models, and MongoDB behavior cooperate.

## `client/src/utils/date.test.js`

Already covered under client utils. It represents a small frontend unit-test layer.

## What is not fully automated

There is no committed end-to-end browser test suite. Desktop/mobile screenshots and manual browser workflows exist as QA evidence. A production improvement would add Playwright/Cypress for login → booking → approval.

## Commands

```bash
npm test
npm run lint
npm run build
```

- Tests verify behavior.
- Lint verifies static conventions/suspicious patterns.
- Build verifies the production frontend can compile.

---

# Part 19 — Supporting files and why they exist

## `postman/LabReserve.postman_collection.json`

A saved Postman collection containing health, auth, equipment, booking, and maintenance requests. Variables such as `baseUrl`, token, booking ID, and ticket ID make calls reusable.

Postman does not create endpoints. It is an HTTP client for testing endpoints implemented by Express routes.

## `design/labreserve-dashboard-concept.png`

The visual reference used for the dashboard. It is an artifact, not executable code.

## `design/DESIGN_SYSTEM.md`

Records visual intentions: navy institutional navigation, emerald actions, amber maintenance, red danger, compact operational tables, and responsive behavior.

## `docs/qa/dashboard-desktop.png` and `dashboard-mobile.png`

Rendered QA screenshots proving two viewport layouts. They do not automatically prove behavior.

## `docs/API.md`

Concise endpoint reference for method, path, access and request/response expectations.

## `docs/ARCHITECTURE.md`

Concise architecture/data/auth/upload/error design reference.

## `docs/COMPLETE_BEGINNER_WALKTHROUGH.md`

Shorter concept-first tutorial. Useful before this deeper encyclopedia.

## `docs/INTERVIEW_DEFENSE.md`

Prepared questions, concise answers, production improvements, and honest authorship guidance.

## `docs/PROJECT_STUDY_GUIDE.md`

Fast workflow-based revision checklist.

## `docs/RESUME_BULLETS.md`

Project title/bullets plus warnings against unimplemented claims.

## `docs/COMPLETE_CODEBASE_STORY.md`

This master document.

---

# Part 20 — Database deep-defense section

This should be your strongest interview territory.

## The four collections

```text
users
equipment
bookings
maintenancetickets
```

## Why MongoDB here?

Reasonable answer:

> The domain has document-shaped entities and the MERN stack made iteration direct through Mongoose. Equipment also contains a small embedded booking-rules object. Relationships are still represented explicitly through ObjectId references. A relational database would also be a valid choice—especially if stronger relational constraints and transactional scheduling became central.

Do not answer “MongoDB is always faster” or “MongoDB has no schema.” Mongoose defines an application schema and performance depends on workload/index/query design.

## `populate` in baby language

Stored booking:

```json
{ "equipment": "64f...", "user": "91a..." }
```

After populate for response:

```json
{
  "equipment": { "_id": "64f...", "name": "HPLC", "room": "310" },
  "user": { "_id": "91a...", "name": "Avery" }
}
```

The database record still stores IDs. Populate performs related lookups for application convenience.

## Index mental model

Without an index, MongoDB may inspect many documents. An index is like a library catalogue that narrows candidates. It consumes storage and adds write maintenance, so choose it based on queries.

Explain the compound booking index in its left-to-right context, but do not claim it guarantees non-overlap. Arbitrary time ranges cannot be made unique by that index.

## The concurrency limitation

Current booking creation:

```text
Request A checks: no conflict
Request B checks: no conflict
Request A inserts
Request B inserts
```

If A and B arrive nearly simultaneously, query-then-insert is not one atomic exclusion operation.

A stronger fixed-slot design:

1. Divide reservable time into defined slot records.
2. Give each slot a unique compound index `(equipment, slotStart)`.
3. Insert all needed slot records inside a transaction.
4. A duplicate-key conflict prevents double allocation.

Alternative systems may use database locks/serializable transactions or a dedicated scheduling allocation mechanism.

## Why approval checks again

Even without simultaneous-millisecond races, database state may change between request and review. Approval therefore revalidates against approved records.

## Transactions worth discussing

- Maintenance ticket status + equipment status should ideally update atomically.
- Multi-slot reservation creation could be transactional.
- Image upload and MongoDB change cannot form a normal single database transaction because Cloudinary is an external system; compensation/cleanup logic is needed.

---

# Part 21 — Security deep-defense section

## Passwords

- Browser masks input visually.
- Server bcrypt-hashes password before storage.
- Login uses bcrypt compare.
- Hash is excluded from ordinary queries/responses.

## Access token

- Short-lived.
- Sent in Authorization header.
- Signed claims include user ID and role.
- Server verifies signature/expiry.
- Token is not encrypted.

## Refresh token

- Longer-lived.
- Stored raw in HTTP-only cookie.
- Hash stored in database.
- Rotated on refresh/login.
- Cleared/revoked on logout.

## Frontend guard versus backend authorization

React hides/redirects for user experience. Express middleware enforces real permissions because HTTP can be called without React.

## Other controls

- Helmet headers.
- Exact-origin credentialed CORS.
- Auth rate limit.
- JSON/urlencoded 1 MB limits.
- Multer 5 MB/type filters.
- manual/Mongoose validation.
- environment secrets ignored by Git.

## Honest security improvements

- dedicated request validation library and sanitization policy;
- stronger auth-specific rate limit/account defenses;
- CSRF analysis/defense for cookie-auth endpoints, especially cross-site deployment;
- session collection for multiple devices and revocation metadata;
- production secret manager;
- audit logging;
- automated dependency/security scanning.

---

# Part 22 — Honest limitations and intelligent improvements

Knowing limitations makes you more credible.

| Current limitation | Why it matters | Sensible improvement |
|---|---|---|
| Query then insert booking | High-contention race | Fixed slots + unique index/transaction |
| Approval query then save | Concurrent approvals can race | Atomic allocation/locking design |
| Maintenance uses two writes | Partial inconsistency possible | MongoDB transaction |
| Hour validation ignores minutes | 20:30 may pass for close 20 | Compare full local minutes |
| Per-equipment availability query | N+1 query growth | Aggregation/batched query |
| `nextAvailable` semantics | Ignores free gap before future booking | Calculate availability intervals |
| Frontend page controls hardcoded | Backend pagination underused | Real page state/buttons |
| Global search/bell visual only | Looks functional but is not | Wire up or remove/label |
| Demo auth is fake | Not security evidence | Clearly label demo; use integration tests |
| Single refresh hash/user | New login invalidates prior session | Session collection per device |
| Regex search despite text index | Index may not help | Use `$text`/Atlas Search or suitable prefix index |
| Deleting equipment can leave history refs | Broken historical populate possible | Soft delete/archive |
| Limited frontend API error states | Some failures may feel silent | Shared loading/error boundaries |

Do not implement all of these now. The ability to choose the highest-value improvement is itself engineering judgement.

---

# Part 23 — Interview answers at three depths

## Thirty-second introduction

> LabReserve is a backend-focused MERN application for reserving shared laboratory equipment and managing maintenance. Students browse instruments and request time slots, while administrators manage equipment and approve bookings. My main technical focus is the MongoDB data model, rotating JWT session flow, role-based APIs, and interval-overlap validation. The project also supports Multer/Cloudinary uploads and has unit plus MongoDB-backed API integration tests.

## Two-minute architecture answer

> The React client is organized into route pages, reusable components, Auth Context, and a shared API client. The API client adds the access token, includes the HTTP-only refresh cookie, refreshes once on an eligible 401, and can switch to an in-memory demo adapter. On the backend, Express routes compose authentication, role checks, upload parsing, and controllers. Controllers coordinate feature workflows while booking and Cloudinary services hold reusable rules. Four Mongoose models represent users, equipment, bookings, and maintenance tickets. Responses and errors have consistent JSON shapes. The central domain query rejects an active interval when an existing start is before the requested end and the existing end is after the requested start.

## Deep database answer

> Bookings reference equipment, requester, and optional reviewer through ObjectIds, while equipment embeds its small booking-rules object. The conflict query filters one equipment and pending/approved statuses and applies strict interval intersection operators, so adjacent intervals are allowed. A compound index covers equipment, start, end, and status dimensions. This is application-level validation, not a concurrency lock: two simultaneous query-then-insert operations could race. For higher contention I would model fixed slot records with a unique `(equipment, slotStart)` index and insert required slots transactionally.

## If asked “what was the hardest part?”

> The interesting part was not CRUD itself; it was keeping scheduling rules consistent across creation and admin approval while returning useful conflict errors. I separated time-window and overlap rules into a service so they could be unit-tested independently, then integration-tested the full booking and approval workflow.

## If asked “why full-stack if database is your strong area?”

> I can trace the complete browser-to-database path and modify the React/API layers, but my deepest focus in this project is backend and data design. I would rather be precise about that focus than claim advanced frontend expertise I did not use.

## If asked “who wrote the project?”

Use the truthful answer required by your actual workflow. A safe version when AI assistance was involved:

> I used an AI coding assistant to accelerate scaffolding and implementation, then studied the architecture, ran the test suite, traced the workflows, and made/verified changes. I can explain the current design and its limitations; I do not claim that every line was typed manually.

Do not claim solo manual authorship if that is false. Modern tool use is defendable; misrepresentation is not.

---

# Part 24 — Questions you must answer without notes

## Foundation

1. What runs in the browser and what runs in Node.js?
2. React versus Node versus Express?
3. MongoDB versus Mongoose?
4. What is REST?
5. Does Postman create routes?
6. What are method, URL, headers, body, query and path parameters?
7. What do `req`, `res`, and `next` mean?

## React

8. Component versus prop versus state?
9. What is a controlled form?
10. Why use `useEffect`?
11. Why is `load` wrapped in `useCallback`?
12. What does Auth Context solve?
13. What does `<Outlet />` do?
14. Why is `ProtectedRoute` not sufficient security?
15. How does `FormData` differ from JSON?
16. Why clean up the Escape event listener?

## API client/auth

17. Where is the access token stored?
18. Where is the refresh token stored?
19. Why can JavaScript not read the refresh cookie?
20. What happens after an access-token 401?
21. Why use `refreshPromise`?
22. Why retry only once?
23. Are JWT payloads encrypted?
24. Why store a hash of the refresh token?
25. What does token rotation mean?

## Express

26. Why are routes, controllers, services, and models separate?
27. Why does middleware order matter?
28. Authentication versus authorization?
29. 401 versus 403?
30. What does `asyncHandler` solve?
31. Why is error middleware last?
32. What do Helmet, CORS, rate limit, Morgan, cookie parser, and body parsers do?

## Database/business rules

33. Explain all four models.
34. Reference versus embedded document?
35. What does `populate()` do?
36. What does `lean()` do and why use it?
37. What is an index and its tradeoff?
38. Derive the interval-overlap formula.
39. Why are adjacent bookings allowed?
40. Why ignore rejected/cancelled records?
41. Why check again during approval?
42. What race still exists?
43. How would fixed slots and a unique index help?
44. Why can equipment with future bookings not be deleted?
45. Why update equipment status during maintenance?

## Uploads/testing

46. Multer versus Cloudinary?
47. Why store URL/public ID rather than image bytes?
48. Why does upload middleware run after authorization?
49. Unit test versus integration test?
50. Why use in-memory MongoDB?
51. Why does Supertest not require a real listening port?
52. What complete workflow is integration-tested?

## Design and improvement

53. Why choose MongoDB, and when might SQL be better?
54. Name three honest limitations.
55. Which single improvement would you prioritize and why?
56. What is demo mode and what does it not prove?
57. What would change during deployment?

If you can answer 45+ clearly and trace Stories B, D, E, and F in code, you can defend this project strongly at entry level.

---

# Part 25 — Active exercises that convert reading into ownership

Do these in order. Attempt them before asking an assistant to write the change.

## Exercise 1 — Trace one booking on paper

Write every function/file touched by `POST /api/bookings`, including error path. Then compare with Story D.

## Exercise 2 — Change maximum duration

Change default from four hours to three. Update the relevant test. Run all tests.

Files likely involved:

```text
server/src/models/Equipment.js
server/tests/bookingService.test.js
```

Explain why existing seeded equipment may retain its previously stored value until reseeded/migrated.

## Exercise 3 — Add admin review note

Backend already accepts `reviewNote`. Add a controlled field to the approval UI and send it.

Think through:

```text
React state
→ PATCH body
→ controller trims
→ model max length
→ response/display/test
```

## Exercise 4 — Add actual pagination

Store page, pass it to equipment query, read pagination metadata, and enable buttons. Reset page when filters change.

## Exercise 5 — Add one backend validation test

Try booking in the past or beyond maximum duration through Supertest and assert HTTP 400.

## Exercise 6 — Break authentication deliberately

Temporarily change access secret, observe 401, trace refresh behavior, then restore. Never commit real secrets.

## Exercise 7 — Add `equipmentCode`

Carry one field through:

```text
Mongoose schema
→ create/update allow-list
→ API form
→ UI row
→ seed
→ integration assertion
```

This is an excellent readiness test because it crosses every layer without changing architecture.

---

# Part 26 — A seven-session study plan

Keep DSA separately protected. Each session is roughly 60–90 focused minutes.

## Session 1: campus movie and boot

- Parts 1–8.
- Open `index.html`, `main.jsx`, `App.jsx`, Auth Context and `api.js`.
- Explain startup and protected route aloud.

## Session 2: pages/components

- Part 9.
- Change one visible label/style.
- Trace form state in BookingModal.

## Session 3: Express machinery

- Parts 10–11 and route files.
- Use Postman on health/login/me.
- Explain middleware order.

## Session 4: models/database

- Parts 12–13 and 20.
- Draw four collections and references.
- Solve five interval examples manually.

## Session 5: controllers

- Parts 14–16.
- Trace booking, approval, upload, maintenance.
- Add one validation test.

## Session 6: testing/security

- Parts 18 and 21.
- Run test/lint/build.
- Explain access/refresh token lifecycle.

## Session 7: interview rehearsal

- Parts 22–25.
- Give 30-second and two-minute explanations without notes.
- Complete one cross-layer change.

After this, revise using Stories and questions rather than rereading the entire document every time.

---

# Part 27 — Baby glossary

| Word | Baby-language meaning |
|---|---|
| API | Agreed doorway for programs to exchange requests/responses |
| Endpoint | One method + URL doorway |
| REST | Common conventions for resource-oriented HTTP APIs |
| Route | Express rule matching method/path to handlers |
| Middleware | Reusable checkpoint between request and response |
| Controller | Function coordinating one feature operation |
| Service | Reusable specialist/business/infrastructure logic |
| Schema | Allowed shape/rules of stored document |
| Model | Mongoose object used to query/create documents |
| Document | One MongoDB record |
| Collection | Group of MongoDB documents |
| ObjectId | MongoDB identifier often used as reference |
| Populate | Replace referenced ID with selected related data in result |
| Index | Extra lookup structure improving selected queries |
| JWT | Signed token carrying claims |
| Hash | One-way derived representation used for verification |
| Cookie | Browser-managed value attached to matching requests |
| HTTP-only | Browser JavaScript cannot directly read cookie |
| CORS | Browser/server rules for permitted cross-origin requests |
| State | React data that can change and rerender UI |
| Prop | Data parent passes to child component |
| Hook | React function such as `useState`/`useEffect` |
| Controlled input | Input whose displayed value comes from React state |
| Promise | Representation of future success/failure |
| `async/await` | Syntax for waiting on promises clearly |
| `try/catch/finally` | Handle failure and always-run cleanup |
| FormData | Browser container for multipart text/file data |
| MIME type | Declared media type such as `image/png` |
| Transaction | Group of database operations succeeding/failing together |
| Race condition | Result depends on near-simultaneous operation timing |

---

# Part 28 — The final memory palace

Close the document and imagine entering the campus:

1. `index.html` gives you an empty reception screen.
2. `main.jsx` switches on React, routing, and identity office.
3. `App.jsx` points you toward the correct room.
4. A page writes your form data on a React-state notepad.
5. `api.js` becomes the courier and attaches your short-lived badge.
6. `app.js` is the campus entrance pipeline.
7. A route reads the form label and selects an office.
8. Authentication checks identity; authorization checks permission.
9. A controller coordinates the request.
10. A service opens the specialist rulebook.
11. A model validates the official record form.
12. MongoDB stores or retrieves the permanent record.
13. Error middleware or the controller prints a consistent receipt.
14. The courier carries JSON back.
15. React updates state and redraws the screen.

The one formula written on the booking-office wall is:

```text
existingStart < requestedEnd
AND
existingEnd > requestedStart
```

The one security distinction written at the gate is:

```text
Authentication = who are you?
Authorization  = may you do this?
```

The one honest production limitation written in the engineer's notebook is:

```text
Check-then-insert prevents ordinary overlaps,
but it is not an atomic high-contention lock.
```

And the complete project in one breath is:

> React collects and displays state; the shared client sends authenticated HTTP requests; Express routes pass through middleware into controllers; services apply booking/upload rules; Mongoose models communicate with MongoDB; consistent JSON returns to React; tests prove the central workflows.

When this story plays naturally in your head, you do not need to memorize the codebase. You understand why every important file exists and how they cooperate.
