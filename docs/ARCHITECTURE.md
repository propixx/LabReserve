# Architecture

## One-sentence explanation

React sends HTTP requests to Express routes; middleware authenticates and validates the request; controllers run feature logic through Mongoose models; MongoDB persists the result; Express returns JSON; React updates the visible state.

```text
Browser / React
      │ HTTP + JSON or multipart/form-data
      ▼
Express route
      ▼
Authentication / role / upload middleware
      ▼
Controller
      ▼
Service and Mongoose model
      ▼
MongoDB
      │
      └── JSON response → React state → rendered UI
```

## Main responsibilities

| Layer | Responsibility | Example |
|---|---|---|
| React page | Collect input and display server state | `DashboardPage.jsx` |
| API client | Add token, send HTTP request, refresh an expired session | `services/api.js` |
| Route | Match method/path and compose middleware | `routes/bookingRoutes.js` |
| Middleware | Run reusable work before a controller | `authenticate`, `authorize` |
| Controller | Validate request, coordinate models/services, send response | `createBooking` |
| Service | Encapsulate reusable domain/integration logic | overlap query, Cloudinary upload |
| Model | Define stored document shape and indexes | `Booking.js` |

## Data model

### User

- Name, unique email, department, role
- Stores a bcrypt password hash, never the original password
- Stores a bcrypt hash of the latest refresh token

### Equipment

- Name, category, laboratory, room, description, operating status
- Optional Cloudinary URL and public ID
- Booking rules: opening hour, closing hour, maximum duration

### Booking

- References one user and one equipment record
- Start/end time, purpose, status
- Optional reviewer and review note

### MaintenanceTicket

- References equipment and reporting user
- Title, description, priority, workflow status
- Resolution note and timestamp

## Booking conflict rule

Two half-open intervals overlap when:

```text
existing.start < requested.end
AND
existing.end > requested.start
```

The strict inequalities allow adjacent reservations such as 10:00–12:00 and 12:00–14:00. Pending and approved reservations block a new request; rejected and cancelled reservations do not.

Relevant code: `server/src/services/bookingService.js`.

## Authentication lifecycle

1. Registration/login verifies credentials.
2. API returns a short-lived access token in JSON.
3. API sends a longer-lived refresh token as an HTTP-only cookie.
4. Client holds the access token in session storage and adds it as `Authorization: Bearer …`.
5. When an authenticated request returns `401`, the client calls `/auth/refresh` once.
6. Server verifies the cookie and its stored bcrypt hash, rotates it, and returns a fresh access token.
7. Logout clears both the cookie and stored refresh-token hash.

The cookie is inaccessible to React, reducing exposure of the refresh credential. The access token is deliberately short-lived.

## Role authorization

`authenticate` identifies the user. `authorize("admin")` then checks the role. Authentication and authorization are separate because knowing who someone is does not automatically mean they may perform an admin action.

## Upload lifecycle

```text
Browser FormData
→ Multer validates type/size and exposes req.file
→ controller passes the in-memory buffer to Cloudinary
→ Cloudinary returns secure_url + public_id
→ MongoDB stores those two strings
```

The database does not store the image bytes. Cloudinary serves optimized media while MongoDB stores references.

## Error contract

Success:

```json
{ "success": true, "data": {} }
```

Failure:

```json
{ "success": false, "error": { "message": "...", "details": {} } }
```

Controllers throw `ApiError`; `asyncHandler` forwards rejected promises to the centralized error middleware.

## Deliberate scope choices

- REST instead of GraphQL: easier to trace and sufficient for the workflows.
- Context API instead of Redux: authentication is the only truly global state.
- One Express service instead of microservices: this application does not need distributed-system complexity.
- Native dates instead of a large date library: required operations are limited.
- Cloudinary optional: the project remains runnable without provider credentials.
- Docker excluded: useful later, but not necessary to demonstrate the application architecture.
