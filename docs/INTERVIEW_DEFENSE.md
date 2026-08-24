# Interview Defense

## 30-second introduction

“LabReserve is a MERN application for reserving shared laboratory instruments. Students search equipment, request time intervals, track approvals, and report maintenance issues. Administrators manage the catalogue and approve requests. The main backend feature is conflict detection: before creating or approving a booking, the API checks whether its interval intersects any pending or approved reservation. I also implemented JWT access and refresh authentication, role middleware, consistent errors, and optional Multer/Cloudinary uploads.”

## Why this project?

Shared laboratories often coordinate expensive equipment through spreadsheets or messages. That makes schedule conflicts and equipment downtime hard to see. The project turns those two workflows—reservation and maintenance—into one controlled system.

## Questions you should be ready for

### What are React, Node, and Express doing?

React renders the browser interface. Node runs server-side JavaScript. Express runs on Node and provides routing, middleware, request handling, and response helpers.

### Did Postman create your routes?

No. Routes are defined in Express. Postman only sends requests to test them. A route connects an HTTP method/path to middleware and a controller.

### Explain `req`, `res`, and `next`.

`req` contains incoming body, parameters, query, headers, and the user attached by auth middleware. `res` constructs the outgoing status and JSON. `next()` passes control to the next middleware/controller, and `next(error)` reaches the error handler.

### How are passwords protected?

The API hashes them with bcrypt using a salt and stores only the hash. Login compares the supplied password against the hash. The dots displayed while typing come from the HTML password input, not bcrypt.

### Are JWTs automatically refreshed?

No. The project explicitly implements `/auth/refresh`. The client calls it after a `401`; the server validates an HTTP-only refresh cookie and its stored hash, rotates it, and returns a new access token.

### Why use two tokens?

Access tokens are short-lived and sent with API requests. Refresh tokens live longer but are restricted to an HTTP-only cookie. This limits how long a stolen access token remains useful without forcing frequent login.

### How do you stop booking conflicts?

I query active bookings for the same equipment where `existing.start < requested.end` and `existing.end > requested.start`. If one exists, the API returns `409 Conflict`.

### Why do adjacent bookings work?

The comparisons are strict. For 10–12 and 12–14, the first end is not greater than the second start, so they do not overlap.

### Why check again during approval?

Another request may be approved after the student creates the request. Rechecking prevents an administrator from approving a now-conflicting interval.

### What does middleware do here?

Authentication identifies the user, authorization checks the role, Multer parses file uploads, rate limiting protects auth endpoints, and centralized error middleware standardizes failures.

### Why not store images in MongoDB?

Large binary media increases database size and makes delivery inefficient. Cloudinary stores and serves the media; MongoDB stores the returned URL and public ID.

### What does Multer do that Express JSON parsing cannot?

Uploaded files arrive as `multipart/form-data`, not JSON. Multer parses that encoding, validates size/type, and exposes the file buffer as `req.file` before the controller runs.

### Why MongoDB?

The application data maps naturally to documents and references, Mongoose provides schema validation and indexes, and MongoDB is sufficient for the project’s query patterns. A relational database would also be valid, especially if the system required stronger transactional scheduling constraints.

### What happens on an API error?

Controllers throw an `ApiError`. `asyncHandler` forwards promise failures, and the final error middleware returns one predictable JSON shape with the correct HTTP status.

### How did you test it?

Backend tests verify the health/error contract and overlap/window logic. Frontend tests verify date helpers. The client is linted and production-built. Browser QA covered conflict rejection, successful booking, admin approval, desktop layout, and mobile layout.

### What would you improve for production?

- Stronger concurrency control or fixed slot allocation for high-contention equipment
- Institutional single sign-on and email verification
- Audit logs and notification jobs
- More integration tests using an isolated test database
- Accessibility audit and cross-browser testing
- Object-level storage policies, monitoring, backups, and deployment automation

## Honest answer if asked who wrote it

“I used an AI coding agent to accelerate implementation, then studied the architecture, ran the tests, traced the main flows, and modified features myself. I can explain the code and the design choices.”

That answer is far safer than pretending every line was manually typed.
