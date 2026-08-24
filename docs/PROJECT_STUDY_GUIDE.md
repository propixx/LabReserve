# Project Study Guide

Do not try to memorize every file. Learn the project by tracing six workflows.

## First: know these words

- **React:** builds the browser interface and holds visible state.
- **Node.js:** runs JavaScript outside the browser.
- **Express:** organizes the Node server into routes and middleware.
- **Route:** matches an HTTP method and URL.
- **Middleware:** reusable function between the request and final controller.
- **Controller:** feature function that reads `req`, performs work, and sends with `res`.
- **Mongoose model:** JavaScript representation of a MongoDB collection.
- **MongoDB:** document database that persists application records.
- **Multer:** parses uploaded `multipart/form-data` and exposes `req.file`.
- **Cloudinary:** stores media and returns a stable URL/public ID.
- **bcrypt:** one-way password hashing; it is unrelated to hiding typed characters.
- **JWT:** signed token containing claims; refresh is implemented explicitly, not automatic.

## Workflow 1: registration

```text
RegisterPage
→ POST /api/auth/register
→ authRoutes.register
→ authController.register
→ User.setPassword (bcrypt)
→ User.save
→ access + refresh tokens
→ AuthContext stores the user
```

Be able to explain why the database stores `passwordHash`, not `password`.

## Workflow 2: protected request

```text
Dashboard calls GET /api/equipment
→ API client adds Authorization header
→ equipment route runs authenticate
→ authenticate verifies JWT and sets req.user
→ controller queries Equipment
→ JSON returns to React
```

`next()` is what hands control from authentication middleware to the next function.

## Workflow 3: booking and conflict detection

```text
Book button
→ BookingModal
→ POST /api/bookings
→ authenticate
→ createBooking controller
→ validate time window
→ findBookingConflict service
→ Booking.create if no overlap
→ UI success state
```

Memorize the interval rule conceptually, not the exact Mongo syntax:

```text
existing starts before requested ends
AND existing ends after requested starts
```

## Workflow 4: administrator approval

```text
Approvals page
→ PATCH /bookings/:id/review
→ authenticate
→ authorize("admin")
→ reviewBooking
→ recheck approved conflicts
→ save reviewer and status
```

The second conflict check matters because the schedule could change between the original request and approval.

## Workflow 5: image upload

```text
Equipment form creates FormData
→ Multer checks size/type
→ req.file
→ Cloudinary upload
→ secure URL saved on Equipment
```

Without Cloudinary configuration, administrators may submit a regular image URL.

## Workflow 6: maintenance

```text
User reports issue
→ MaintenanceTicket created as open
→ Admin changes it to in_progress
→ Equipment becomes maintenance
→ Admin resolves ticket
→ Equipment becomes operational
```

This is a useful example of one action updating two related collections.

## Files to read, in order

1. `server/src/app.js`
2. `server/src/routes/bookingRoutes.js`
3. `server/src/middleware/auth.js`
4. `server/src/controllers/bookingController.js`
5. `server/src/services/bookingService.js`
6. `server/src/models/Booking.js`
7. `client/src/services/api.js`
8. `client/src/components/BookingModal.jsx`
9. `client/src/pages/DashboardPage.jsx`
10. Repeat the same route → middleware → controller → model trace for auth and maintenance.

## Changes you should make yourself

Make at least two before presenting the project:

1. Change the default maximum booking duration from 4 hours to 3 and update the related test.
2. Add a “My department only” equipment filter or a maintenance-ticket count to the dashboard.

If you can make and debug those changes, you are no longer merely recognizing the code.

## What not to claim

- Do not call it a microservice architecture.
- Do not claim real-time scheduling; the UI uses request/response REST.
- Do not claim production-scale concurrency guarantees. The current overlap query is appropriate for this portfolio scope; a high-contention production system would add stronger locking/slot-allocation guarantees.
- Do not claim Docker, Redis, WebSockets, Redux, or AWS unless you actually add and understand them.
