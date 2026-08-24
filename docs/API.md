# REST API Reference

Base URL: `http://localhost:5000/api`

Authenticated endpoints expect:

```http
Authorization: Bearer <access-token>
```

The refresh token is normally sent automatically as an HTTP-only cookie.

## Health

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API readiness check |

## Authentication

| Method | Route | Access | Body |
|---|---|---|---|
| POST | `/auth/register` | Public | `name`, `email`, `password`, optional `department` |
| POST | `/auth/login` | Public | `email`, `password` |
| POST | `/auth/refresh` | Refresh cookie | Empty body |
| POST | `/auth/logout` | Public | Empty body |
| GET | `/auth/me` | User | — |

Clients cannot register themselves as administrators. The public registration controller always uses the model’s `student` default.

## Equipment

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/equipment` | User | Paginated/searchable catalogue |
| GET | `/equipment/filters` | User | Distinct categories and laboratories |
| GET | `/equipment/:id` | User | Equipment details |
| POST | `/equipment` | Admin | Create equipment; JSON or multipart form |
| PATCH | `/equipment/:id` | Admin | Update fields or replace uploaded image |
| DELETE | `/equipment/:id` | Admin | Delete if no active future booking exists |

Catalogue query parameters: `search`, `category`, `laboratory`, `status`, `page`, `limit`.

Multipart image field name: `image`.

## Bookings

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/bookings/mine` | User | Current user’s requests |
| GET | `/bookings` | Admin | All requests; optional `status` and `equipmentId` |
| POST | `/bookings` | User | Create conflict-checked request |
| PATCH | `/bookings/:id/review` | Admin | Approve or reject pending request |
| PATCH | `/bookings/:id/cancel` | Owner/Admin | Cancel before start |

Create body:

```json
{
  "equipmentId": "<mongo-id>",
  "startTime": "2030-01-10T10:00:00.000Z",
  "endTime": "2030-01-10T12:00:00.000Z",
  "purpose": "Catalyst sample analysis"
}
```

Conflict response uses HTTP `409` and may include the conflicting time window.

## Maintenance

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/maintenance` | User/Admin | Own tickets for users, all tickets for admins |
| POST | `/maintenance` | User | Report an issue |
| PATCH | `/maintenance/:id` | Admin | Set `open`, `in_progress`, or `resolved` |

Moving a ticket to `in_progress` marks the equipment as `maintenance`. Resolving it returns the equipment to `operational`.

## Dashboard

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/dashboard/summary` | User | Counts, upcoming reservations, open tickets |

## Important status codes

| Code | Meaning here |
|---|---|
| 200 | Successful read/update |
| 201 | Record created |
| 400 | Missing/invalid input |
| 401 | Missing, expired, or invalid authentication |
| 403 | Authenticated but lacks the required role |
| 404 | Record or route not found |
| 409 | Duplicate email, booking conflict, or invalid state transition |
| 500 | Unexpected server failure |
