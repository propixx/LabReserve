# LabReserve: Complete Beginner-to-Interview Walkthrough

This document explains the actual LabReserve project from the first browser click to the final MongoDB response. It assumes you faintly remember HTML, CSS, JavaScript, React, and MERN but cannot confidently build the project alone yet.

Do not memorize every line. Your goal is to understand the path followed by data.

## How to use this document

For every section:

1. Read the explanation.
2. Open the referenced file beside it.
3. locate the shown code yourself.
4. Explain it aloud without looking at this document.
5. Make the small exercise when one is provided.

If you only read passively, much of it will disappear again. If you trace and change the code, you will retain it.

---

# Part 1: What did we build?

LabReserve is a laboratory equipment reservation and maintenance application.

There are two types of users:

- A **student/researcher** can browse equipment, request a booking, cancel it, and report an issue.
- An **administrator** can create/update equipment, approve bookings, and resolve maintenance tickets.

The main business rule is:

> Two people should not be allowed to reserve the same equipment during overlapping times.

The application has four major technical parts:

```text
React frontend
    ↓ HTTP requests
Node.js + Express backend
    ↓ Mongoose queries
MongoDB database
    ↓ optional media upload
Cloudinary
```

## The technologies in baby language

### HTML

Describes the structure of a page: headings, forms, buttons, inputs and sections.

React eventually produces HTML elements for the browser.

### CSS

Controls appearance and layout: colours, spacing, responsive behaviour, fonts and animations.

LabReserve’s CSS is in:

```text
client/src/styles.css
```

### JavaScript

Provides behaviour and logic: clicking buttons, storing state, making API requests, validating data and changing the page.

Both the frontend and backend use JavaScript.

### React

React is a library for building the browser interface from components.

A component is a JavaScript function that returns UI:

```jsx
function PageHeader({ title }) {
  return <h1>{title}</h1>;
}
```

When its data or state changes, React renders the affected interface again.

### Node.js

Browsers can execute JavaScript. Node.js allows JavaScript to execute outside the browser.

Our backend is JavaScript running through Node.js.

### Express

Express is a framework running on Node.js. It makes it easier to:

- Create routes
- Read requests
- Send responses
- Run middleware
- Handle errors

Node is the runtime; Express is the server framework.

### MongoDB

MongoDB is the database. It stores records as document-like objects.

Example equipment document:

```json
{
  "name": "Zeiss Axio Imager M2",
  "category": "Microscopy",
  "laboratory": "Cell Biology Lab",
  "room": "Room 204",
  "status": "operational"
}
```

### Mongoose

Mongoose is a Node library used between Express and MongoDB.

It defines schemas, validates fields and provides methods such as:

```javascript
Equipment.find()
Equipment.findById(id)
Equipment.create(data)
Equipment.findByIdAndUpdate(id, changes)
```

### REST API

An API allows the frontend and backend to communicate.

Examples:

```http
GET    /api/equipment        read equipment
POST   /api/bookings         create a booking
PATCH  /api/bookings/:id     modify a booking
DELETE /api/equipment/:id    delete equipment
```

Postman and Thunder Client do not create routes. They send requests to routes so we can test them.

---

# Part 2: The complete request–response journey

Suppose a student presses **Confirm booking**.

```text
1. React receives the click.
2. BookingModal collects form state.
3. api.post sends an HTTP request.
4. Express matches POST /api/bookings.
5. Authentication middleware verifies the JWT.
6. createBooking controller reads req.body and req.user.
7. Booking service validates the time and searches for conflicts.
8. Mongoose creates a MongoDB document.
9. Express sends a JSON response.
10. React closes the modal and shows success.
```

This is the most important path in the project:

```text
React component
→ API client
→ Express route
→ middleware
→ controller
→ service/model
→ MongoDB
→ JSON response
→ React state
```

If you can trace this for registration, booking and maintenance, you understand the project’s architecture.

---

# Part 3: How the frontend starts

## `index.html`

File:

```text
client/index.html
```

The important element is:

```html
<div id="root"></div>
```

React places the complete application inside this empty element.

Vite loads:

```html
<script type="module" src="/src/main.jsx"></script>
```

## `main.jsx`

File:

```text
client/src/main.jsx
```

Important structure:

```jsx
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
```

Meaning:

- `createRoot` connects React to the HTML root element.
- `BrowserRouter` enables URLs such as `/dashboard` and `/equipment`.
- `AuthProvider` makes logged-in user information available throughout the application.
- `App` defines the actual pages.

## `App.jsx` and routing

File:

```text
client/src/App.jsx
```

Example:

```jsx
<Route path="/dashboard" element={<DashboardPage />} />
<Route path="/equipment" element={<EquipmentPage />} />
<Route path="/bookings" element={<BookingsPage />} />
```

React Router watches the browser URL and renders the corresponding component.

`ProtectedRoute` checks authentication:

```jsx
if (!user) return <Navigate to="/login" replace />;
```

The admin page adds another check:

```jsx
if (admin && user.role !== "admin") {
  return <Navigate to="/dashboard" replace />;
}
```

This frontend check improves user experience, but it is not sufficient for security. Backend middleware must also check the role because users can call APIs without using the interface.

### Check yourself

Explain why hiding an admin button in React is not the same as protecting the admin API.

Correct idea: browser code can be modified or bypassed, so the server must enforce permission.

---

# Part 4: React concepts used in the project

## Components

Repeated UI is separated into components:

```text
AppShell.jsx
BookingModal.jsx
EquipmentThumb.jsx
StatusBadge.jsx
Modal.jsx
PageHeader.jsx
EmptyState.jsx
```

Example usage:

```jsx
<StatusBadge status={booking.status} />
```

`status` is a prop: data passed from a parent component to a child component.

## `useState`

State is data that may change and affect the screen.

In `DashboardPage.jsx`:

```jsx
const [equipment, setEquipment] = useState([]);
const [selected, setSelected] = useState(null);
const [loading, setLoading] = useState(true);
```

- `equipment` contains the visible catalogue.
- `selected` contains the equipment being booked.
- `loading` decides whether to show the loading state.

Changing state:

```jsx
setSelected(item);
```

React sees the change and renders the booking modal.

## Controlled form inputs

In `BookingModal.jsx`:

```jsx
const [form, setForm] = useState({
  startTime: "...",
  endTime: "...",
  purpose: ""
});
```

The input reads from state:

```jsx
<textarea
  name="purpose"
  value={form.purpose}
  onChange={update}
/>
```

And `update` changes state:

```jsx
const update = (event) => {
  setForm((current) => ({
    ...current,
    [event.target.name]: event.target.value
  }));
};
```

`...current` copies the existing fields. The computed key changes only the input that triggered the event.

## `useEffect`

`useEffect` runs work after rendering.

```jsx
useEffect(() => {
  load();
}, [load]);
```

Here it fetches data when the page first appears and whenever the `load` function changes.

Do not use `useEffect` for every calculation. Use it when synchronising React with something outside rendering, such as an API or browser event.

## `useCallback`

`useCallback` keeps the same function reference until its dependencies change:

```jsx
const load = useCallback(async () => {
  // API work
}, [appliedFilters]);
```

It is useful here because `load` is a dependency of `useEffect`.

## `useMemo`

`useMemo` remembers a calculated value until dependencies change:

```jsx
const upcoming = useMemo(
  () => summary.upcomingBookings?.[0],
  [summary.upcomingBookings]
);
```

Do not use it everywhere. It is helpful when deriving a value or stabilising work, but simple calculations usually do not need memoization.

## Context API

File:

```text
client/src/context/AuthContext.jsx
```

Authentication is required on many pages. Passing `user` through every component would be inconvenient.

`AuthProvider` exposes:

```javascript
{ user, loading, login, register, logout, isDemoMode }
```

Any descendant can access it:

```jsx
const { user, logout } = useAuth();
```

Redux is unnecessary because authentication is the only important global state and Context handles it clearly.

---

# Part 5: How frontend API calls work

File:

```text
client/src/services/api.js
```

The page does not repeat `fetch` configuration everywhere. It uses:

```javascript
api.get("/equipment")
api.post("/bookings", body)
api.patch(`/bookings/${id}/cancel`, {})
api.delete(`/equipment/${id}`)
```

The request helper constructs the complete URL:

```javascript
fetch(`${API_URL}${path}`, options)
```

It adds the access token:

```javascript
Authorization: `Bearer ${accessToken}`
```

It also sends cookies:

```javascript
credentials: "include"
```

This is necessary for the HTTP-only refresh-token cookie.

## What happens when the access token expires?

The API may return `401 Unauthorized`.

The client then calls:

```http
POST /api/auth/refresh
```

If refresh succeeds, the client stores the new access token and repeats the original request once.

Refresh is therefore not automatic because of JWT itself. We explicitly wrote the refresh flow.

## Why `FormData` is treated differently

Normal JSON request:

```javascript
headers: { "Content-Type": "application/json" }
body: JSON.stringify(data)
```

Image-upload request:

```javascript
const data = new FormData();
data.append("name", form.name);
data.append("image", file);
```

The browser sets the special multipart boundary. We must not manually force JSON headers for `FormData`.

---

# Part 6: Demo mode versus the real backend

Files:

```text
client/src/services/api.js
client/src/services/mockApi.js
client/.env.demo
```

Running:

```bash
npm run dev:demo
```

sets:

```text
VITE_DEMO_MODE=true
```

The API client then calls `mockRequest` instead of the Express server.

This makes the UI easy to demonstrate without MongoDB. Data exists only in browser memory and resets after refresh.

Running the real application:

```bash
npm run dev
```

uses:

```text
React → Express → MongoDB
```

Important interview honesty:

> Demo mode is an interactive portfolio fallback. The actual server implementation and integration tests use Express, Mongoose and MongoDB.

---

# Part 7: How the backend starts

## `server.js`

File:

```text
server/src/server.js
```

The important flow is:

```javascript
await connectDatabase();
app.listen(port);
```

The database connection is established before accepting requests.

`SIGINT` and `SIGTERM` handlers gracefully close the HTTP server and MongoDB connection.

## `db.js`

File:

```text
server/src/config/db.js
```

```javascript
await mongoose.connect(uri);
```

`MONGODB_URI` tells Mongoose which MongoDB database to use.

## `app.js`

File:

```text
server/src/app.js
```

This builds the Express application.

Important middleware:

```javascript
app.use(helmet());
app.use(cors(...));
app.use(express.json());
app.use(cookieParser());
```

- `helmet` adds safer HTTP headers.
- `cors` allows the approved frontend origin to call the backend.
- `express.json` parses JSON and places it in `req.body`.
- `cookieParser` exposes cookies through `req.cookies`.

Routes are mounted here:

```javascript
app.use("/api/auth", authRouter);
app.use("/api/equipment", equipmentRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/maintenance", maintenanceRouter);
```

This means a route declared as `/login` inside `authRouter` becomes:

```text
/api/auth/login
```

---

# Part 8: Routes, controllers and middleware

## Route

A route answers:

> Which functions should handle this HTTP method and URL?

Example from `bookingRoutes.js`:

```javascript
bookingRouter.post(
  "/",
  asyncHandler(createBooking)
);
```

Because the router is mounted at `/api/bookings`, this becomes:

```http
POST /api/bookings
```

Protected example:

```javascript
bookingRouter.patch(
  "/:id/review",
  authorize("admin"),
  asyncHandler(reviewBooking)
);
```

## Controller

A controller answers:

> What should this feature do?

Typical controller steps:

```text
Read input
→ validate input
→ query or change model
→ send response
```

## Middleware

Middleware is a function between the incoming request and the final response.

Conceptual signature:

```javascript
function middleware(req, res, next) {
  // reusable work
  next();
}
```

Examples in LabReserve:

- Authentication
- Role authorization
- Multer upload parsing
- Rate limiting
- Error handling

## `req`, `res` and `next`

### `req`

Incoming request data:

```javascript
req.body       // JSON/form body
req.params     // /bookings/:id
req.query      // ?status=pending
req.headers    // Authorization header
req.cookies    // refresh cookie
req.user       // attached by our auth middleware
req.file       // attached by Multer
```

### `res`

Builds the outgoing response:

```javascript
res.status(201).json({
  success: true,
  data: { booking }
});
```

### `next`

Passes control:

```javascript
next();       // continue normally
next(error);  // continue to error middleware
```

It is not an `else` condition and does not mean “return the next response.”

---

# Part 9: MongoDB models

Files:

```text
server/src/models/User.js
server/src/models/Equipment.js
server/src/models/Booking.js
server/src/models/MaintenanceTicket.js
```

## Schema versus model versus document

- **Schema:** definition of fields and validation.
- **Model:** class-like object used to query a collection.
- **Document:** one stored record.

Example:

```javascript
const bookingSchema = new mongoose.Schema({ ... });
export const Booking = mongoose.model("Booking", bookingSchema);
```

Creating a document:

```javascript
const booking = await Booking.create({ ... });
```

## References

Booking stores IDs referencing other collections:

```javascript
equipment: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Equipment"
}
```

`populate` replaces the ID with selected related data:

```javascript
Booking.find().populate("equipment", "name laboratory room")
```

MongoDB still stores the ObjectId. `populate` performs related queries for the response.

## Indexes

Indexes help MongoDB search/sort selected fields faster.

Booking has:

```javascript
bookingSchema.index({
  equipment: 1,
  startTime: 1,
  endTime: 1,
  status: 1
});
```

Indexes improve relevant queries but consume storage and make writes slightly more expensive. Do not index every field blindly.

---

# Part 10: Registration, login and tokens

Files:

```text
server/src/controllers/authController.js
server/src/models/User.js
server/src/utils/tokens.js
server/src/middleware/auth.js
```

## Registration

Request:

```http
POST /api/auth/register
```

Body:

```json
{
  "name": "Avery Roberts",
  "email": "student@example.com",
  "password": "strong-password",
  "department": "Chemical Engineering"
}
```

Controller checks required fields and duplicate email.

Password hashing:

```javascript
this.passwordHash = await bcrypt.hash(password, 12);
```

Hashing is one-way. The original password cannot simply be decrypted from the hash.

The dots shown during typing come from:

```html
<input type="password" />
```

That is unrelated to bcrypt.

## Login

The server selects the normally-hidden password hash:

```javascript
User.findOne({ email }).select("+passwordHash")
```

Then compares:

```javascript
await bcrypt.compare(password, user.passwordHash)
```

If valid, the server creates two JWTs.

## Access token

Short-lived token sent with normal API requests:

```http
Authorization: Bearer <token>
```

It contains claims such as user ID and role. JWT payloads are signed, not encrypted, so do not put passwords or secrets inside them.

## Refresh token

Longer-lived credential stored in an HTTP-only cookie.

HTTP-only means browser JavaScript cannot directly read it.

The database stores a bcrypt hash of the latest refresh token. Refresh rotates the token so an older token stops matching.

## Authentication middleware

File:

```text
server/src/middleware/auth.js
```

Flow:

```text
Read Authorization header
→ split Bearer token
→ verify JWT signature/expiry
→ find user
→ attach user to req.user
→ next()
```

## Authentication versus authorization

- Authentication: **Who are you?**
- Authorization: **Are you permitted to do this?**

```javascript
authenticate
authorize("admin")
```

These should remain separate.

---

# Part 11: Booking logic from click to database

This is the most important project section.

## Frontend

File:

```text
client/src/components/BookingModal.jsx
```

Submit sends:

```javascript
api.post("/bookings", {
  equipmentId: equipment._id,
  startTime: new Date(form.startTime).toISOString(),
  endTime: new Date(form.endTime).toISOString(),
  purpose: form.purpose
});
```

Dates are converted to ISO strings so the API receives an unambiguous time representation.

## Route

File:

```text
server/src/routes/bookingRoutes.js
```

All booking routes first run:

```javascript
bookingRouter.use(authenticate);
```

So `req.user` exists before controllers run.

## Controller

File:

```text
server/src/controllers/bookingController.js
```

`createBooking` does the following:

1. Checks required values.
2. Finds equipment.
3. Rejects non-operational equipment.
4. Validates future time, order, duration and laboratory hours.
5. Searches for overlapping pending/approved bookings.
6. Creates a pending booking.
7. Populates related information.
8. Returns HTTP `201 Created`.

## Overlap mathematics

File:

```text
server/src/services/bookingService.js
```

Two intervals overlap when:

```text
existing start < requested end
AND
existing end > requested start
```

MongoDB query:

```javascript
{
  equipment: equipmentId,
  status: { $in: ["pending", "approved"] },
  startTime: { $lt: requestedEnd },
  endTime: { $gt: requestedStart }
}
```

Example:

```text
Existing: 10:00 ───────── 12:00
Request:       11:00 ───────── 13:00
Result: overlap
```

Adjacent example:

```text
Existing: 10:00 ───────── 12:00
Request:                      12:00 ───── 14:00
Result: allowed
```

Because the comparisons are strict, ending exactly when another starts is allowed.

## Why does approval check again?

Time may pass between request and approval. Another reservation could become approved during that period.

The admin review controller searches again for an overlapping approved booking before saving approval.

## HTTP status

Conflict returns:

```http
409 Conflict
```

This is better than `500` because the server is working correctly; the requested state conflicts with an existing record.

### Exercise

Open `bookingService.test.js`. Change one adjacent interval to overlap by one minute and predict the result before running tests.

---

# Part 12: Equipment CRUD

CRUD means:

```text
Create
Read
Update
Delete
```

Routes:

```http
POST   /api/equipment
GET    /api/equipment
PATCH  /api/equipment/:id
DELETE /api/equipment/:id
```

Files:

```text
server/src/routes/equipmentRoutes.js
server/src/controllers/equipmentController.js
server/src/models/Equipment.js
client/src/pages/EquipmentPage.jsx
```

Only administrators can create, update and delete:

```javascript
authorize("admin")
```

Before deletion, the controller checks for active future bookings. Returning `409` protects referential/business consistency.

## Search

Frontend constructs query parameters:

```javascript
const params = new URLSearchParams({ search });
api.get(`/equipment?${params}`);
```

Backend reads:

```javascript
req.query.search
```

and builds a safe escaped regular expression across name, category, laboratory and description.

## Pagination

Backend calculates:

```javascript
skip((page - 1) * limit).limit(limit)
```

For page 3 with 8 items per page:

```text
skip (3 - 1) × 8 = 16 records
```

---

# Part 13: Multer and Cloudinary

Files:

```text
server/src/middleware/upload.js
server/src/services/cloudinary.js
```

Route order:

```javascript
equipmentRouter.post(
  "/",
  authorize("admin"),
  uploadEquipmentImage.single("image"),
  asyncHandler(createEquipment)
);
```

Meaning:

1. Check admin role.
2. Multer parses the `image` file.
3. Controller runs with `req.file` available.

Multer validates:

- JPEG, PNG or WebP
- Maximum 5 MB

The project uses memory storage, so Multer exposes a buffer rather than permanently storing a local file.

Cloudinary flow:

```text
req.file.buffer
→ upload stream
→ Cloudinary stores actual image
→ returns secure_url and public_id
→ MongoDB stores URL and public ID
```

Why store `public_id`?

It allows the previous image to be removed when an administrator replaces or deletes it.

Without Cloudinary credentials, the equipment form can use an ordinary image URL.

---

# Part 14: Maintenance workflow

Files:

```text
client/src/pages/MaintenancePage.jsx
server/src/routes/maintenanceRoutes.js
server/src/controllers/maintenanceController.js
server/src/models/MaintenanceTicket.js
```

Workflow:

```text
User reports issue
→ ticket status = open
→ admin sets in_progress
→ equipment status = maintenance
→ admin sets resolved
→ equipment status = operational
```

This shows one controller changing related collections:

```javascript
await Equipment.findByIdAndUpdate(
  ticket.equipment,
  { status: "maintenance" }
);
```

This is business logic, not merely CRUD.

Potential production improvement: update the ticket and equipment within a MongoDB transaction so either both changes succeed or neither does.

---

# Part 15: Errors and `asyncHandler`

Files:

```text
server/src/utils/ApiError.js
server/src/utils/asyncHandler.js
server/src/middleware/error.js
```

Instead of manually writing error responses in every controller:

```javascript
throw new ApiError(409, "That time overlaps an existing reservation");
```

`asyncHandler` catches rejected promises:

```javascript
export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};
```

The centralized error middleware produces one shape:

```json
{
  "success": false,
  "error": {
    "message": "That time overlaps an existing reservation"
  }
}
```

Benefits:

- Controllers remain readable.
- Clients can handle errors consistently.
- Mongo validation, duplicate keys, invalid IDs and upload errors are normalized.

---

# Part 16: Security choices

## Password hashing

Bcrypt hashes with a computational cost, making mass guessing slower.

## Short-lived access token

Limits how long a stolen access token remains useful.

## HTTP-only refresh cookie

Reduces direct JavaScript access to the longer-lived token.

## Role middleware

Server—not the UI—enforces admin permissions.

## Helmet

Adds safer HTTP response headers.

## Rate limiting

Authentication routes have request limits to reduce brute-force abuse.

## Input and file limits

JSON bodies and images have size limits. Upload MIME types are restricted.

## Secrets

JWT secrets, MongoDB URI and Cloudinary credentials belong in `.env`, which is ignored by Git.

Never push real secrets to GitHub.

## Honest limitation

The application checks for overlap before inserting. For a portfolio system this is reasonable. A very high-contention production scheduler would need stronger concurrency guarantees, such as fixed slots, locks or another transactional allocation design.

Mentioning this limitation demonstrates maturity; it does not weaken the project.

---

# Part 17: Testing

## Commands

```bash
npm test
npm run lint
npm run build
```

## Unit tests

File:

```text
server/tests/bookingService.test.js
```

Tests the booking rule independently of the entire API.

## API integration tests

File:

```text
server/tests/api.integration.test.js
```

An isolated in-memory MongoDB database is started for tests.

The test covers:

```text
register
→ refresh session
→ admin login
→ equipment creation
→ successful booking
→ conflicting booking rejection
→ admin approval
→ maintenance creation and resolution
```

This gives stronger evidence than testing only isolated functions.

## Frontend tests

File:

```text
client/src/utils/date.test.js
```

Tests date helpers used by the forms and interface.

## Browser QA

The rendered application was checked at desktop and mobile widths. The tested interaction path was:

```text
open dashboard
→ submit conflicting booking
→ observe conflict error
→ create free booking
→ log in as admin
→ approve booking
```

Testing pyramid idea:

```text
Many small unit tests
Some API integration tests
Fewer complete browser workflow tests
```

---

# Part 18: Deployment mental model

Local development:

```text
React:  http://localhost:5173
API:    http://localhost:5000
Mongo:  local or Atlas URI
```

Public deployment:

```text
Hosted React URL
→ Hosted Express URL
→ MongoDB Atlas
```

Required environment relationship:

```text
Frontend VITE_API_URL = deployed backend /api URL
Backend CLIENT_ORIGIN = exact deployed frontend URL
Backend MONGODB_URI = Atlas connection string
```

Production refresh cookie normally needs:

```javascript
secure: true
sameSite: "none"
```

when frontend and backend are on different sites. CORS must allow credentials from the exact frontend origin.

Deployment is mainly configuration and debugging, not a new application architecture.

---

# Part 19: Exact files to study

## First pass: understand the flow

Read in this order:

1. `client/src/components/BookingModal.jsx`
2. `client/src/services/api.js`
3. `server/src/app.js`
4. `server/src/routes/bookingRoutes.js`
5. `server/src/middleware/auth.js`
6. `server/src/controllers/bookingController.js`
7. `server/src/services/bookingService.js`
8. `server/src/models/Booking.js`

## Second pass: authentication

1. `client/src/context/AuthContext.jsx`
2. `server/src/routes/authRoutes.js`
3. `server/src/controllers/authController.js`
4. `server/src/models/User.js`
5. `server/src/utils/tokens.js`

## Third pass: remaining features

1. Equipment route → controller → model
2. Maintenance route → controller → model
3. Dashboard and other React pages
4. Tests

---

# Part 20: A fast active-learning schedule

You do not need another full week of videos before touching the project.

## Session 1 — 60 to 90 minutes

- Read Parts 1–8.
- Open the files as instructed.
- Explain React → Express → MongoDB aloud.
- Use Postman or the UI to observe one request.

## Session 2 — 60 to 90 minutes

- Read Parts 9–11.
- Trace registration and booking.
- Draw the overlap rule on paper.
- Run `npm test`.

## Session 3 — 60 to 90 minutes

- Read Parts 12–17.
- Trace upload and maintenance.
- Change maximum duration from 4 to 3 hours.
- Update the relevant test and make it pass.

## Session 4 — 60 minutes

- Read deployment and interview documents.
- Practise the 30-second introduction.
- Answer the questions below without notes.

After these sessions, return primarily to DSA and core CS. Revisit a Chai video only for a specific concept that remains unclear.

---

# Part 21: Questions you must answer without notes

## Basics

1. What is the difference between React, Node.js and Express?
2. Does Postman create API routes?
3. What are `req`, `res` and `next`?
4. What does middleware do?
5. What is a controller?
6. What is the difference between MongoDB and Mongoose?

## React

7. What is a component?
8. What is state?
9. What is a prop?
10. Why is `useEffect` used?
11. Why does authentication use Context?
12. What is a controlled input?

## Backend

13. Trace `POST /api/bookings` through every layer.
14. Why is authentication separate from authorization?
15. What does `asyncHandler` solve?
16. Why return `409` for an overlapping booking?
17. Why check conflicts again during approval?

## Authentication

18. What does bcrypt do?
19. Does bcrypt hide password characters while typing?
20. What information can a JWT contain?
21. Are JWTs encrypted?
22. Do JWTs refresh automatically?
23. Why are there access and refresh tokens?
24. Why use an HTTP-only cookie?

## Uploads

25. What does Multer do?
26. Why cannot `express.json()` process an image upload?
27. What does Cloudinary store?
28. What does MongoDB store for an image?

## Database and logic

29. Explain the overlap condition.
30. Why are adjacent bookings allowed?
31. What is `populate`?
32. What is an index?
33. What is one production limitation of the scheduling logic?

## Testing and improvement

34. What is the difference between a unit and integration test?
35. Which complete workflow is integration-tested?
36. What would you improve for production?

If you can answer at least 28 of these correctly and trace the booking code, you can defend the project at an entry-level interview.

---

# Part 22: Your two required personal changes

Before putting the project on your resume, make these yourself:

## Change 1: booking duration

Change the default maximum duration from 4 hours to 3 hours.

Find:

```text
server/src/models/Equipment.js
server/tests/bookingService.test.js
```

Run tests and fix the expected value.

## Change 2: add one visible feature

Choose one:

- “My department” equipment filter
- Maintenance ticket count on Dashboard
- Equipment-detail modal
- Admin review note input

Do not ask an AI to perform the entire change silently. First identify:

```text
React state
→ API change, if needed
→ route/controller/model change, if needed
→ test
```

You may use AI for help after explaining your intended flow.

---

# Final explanation to remember

```text
LabReserve is a MERN application.

React creates the user interface.
The API client sends HTTP requests.
Express routes choose middleware and controllers.
Authentication middleware verifies JWTs and attaches req.user.
Controllers validate input and run feature logic.
Mongoose models query MongoDB.
Services contain reusable booking and Cloudinary logic.
The API returns consistent JSON.
React updates state and rerenders the interface.

The main domain feature prevents overlapping equipment reservations.
The main security features are bcrypt passwords, short-lived access tokens,
rotating HTTP-only refresh tokens, backend role checks and input/file limits.
```

Once that explanation feels natural, the project is no longer a mysterious collection of copied files. It is a system whose flow you understand.
