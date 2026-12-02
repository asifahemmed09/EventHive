# EventHive

EventHive is a TypeScript and Express REST API for managing community events, attendee bookings, and ticket availability. It uses PostgreSQL for persistent storage and JWT-based authentication with attendee and organizer roles.

## Deployment and interview

- **Live API:** [https://eventhive-kappa-ashen.vercel.app/](https://eventhive-kappa-ashen.vercel.app/)
- **Interview video:** [Google Drive video](https://drive.google.com/file/d/1t6C1HSj3SgAUPuC7ASmLMkDncUYwFX3A/view?usp=sharing)
- **API base URL:** `https://eventhive-kappa-ashen.vercel.app/api/v1`

## Features

- Sign up and log in as an attendee or organizer
- Create, browse, search, update, and delete events
- Book event tickets and cancel bookings
- Track available seats and calculate booking totals
- Validate request bodies and parameters
- Enforce data integrity in PostgreSQL
- Automatically refresh `updated_at` on user, event, and booking updates

## Tech stack

- Node.js, TypeScript, Express
- PostgreSQL (`pg`)
- Zod request validation
- JSON Web Tokens and bcryptjs

## Prerequisites

- Node.js 22.x or 24.x and npm
- A PostgreSQL database hosted on NeonDB, Supabase, Aiven, or another PostgreSQL provider

## Getting started

1. Install dependencies from the project root:

   ```bash
   npm ci
   ```

2. Copy `.env.example` to `.env` and set your database URL and a private JWT secret:

   ```powershell
   Copy-Item .env.example .env
   ```

   Keep `.env` private; it is excluded from version control. Use your provider's PostgreSQL connection string for `DATABASE_URL`.

3. Start the development server:

   ```bash
   npm run dev
   ```

   On startup, EventHive connects to PostgreSQL and creates the required tables and triggers if needed. The API listens on the configured `PORT`.

4. Build and run the production bundle:

   ```bash
   npm run build
   npm start
   ```

## API

Local API base URL: `http://localhost:3000/api/v1`. All routes are prefixed with `/api/v1`. Send JSON request bodies with `Content-Type: application/json`.

Protected routes accept the JWT in either authorization-header format:

```http
Authorization: Bearer <token>
Authorization: <token>
```

Successful responses use this envelope:

```json
{
  "success": true,
  "message": "Description of the result",
  "data": {}
}
```

Errors return `success: false` and a `message`; validation errors may also include an `errors` field.

### Authentication

| Method | Path | Access | Success status | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | `201` | Register an attendee or organizer. |
| `POST` | `/api/v1/auth/login` | Public | `200` | Log in and receive a JWT and user details. |

Signup body (`role` is optional and defaults to `attendee`):

```json
{
  "name": "Alex Example",
  "email": "alex@example.com",
  "password": "secure-password",
  "role": "attendee"
}
```

Login body:

```json
{
  "email": "alex@example.com",
  "password": "secure-password"
}
```

Login response `data` contains `token` and `user` (`id`, `name`, `email`, and `role`). Signup returns the created user without the password.

### Events

| Method | Path | Access | Success status | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/events` | Public | `200` | List events; optionally search titles and descriptions with `?search=<term>`. |
| `GET` | `/api/v1/events/:id` | Public | `200` | Get one event, including organizer details. |
| `POST` | `/api/v1/events` | Organizer | `201` | Create an event. |
| `PATCH` | `/api/v1/events/:id` | Event's organizer | `200` | Update one or more event fields. |
| `DELETE` | `/api/v1/events/:id` | Event's organizer | `200` | Delete an event if it has no confirmed bookings. |

Create-event body:

```json
{
  "title": "Community Night",
  "description": "An evening of local music and food.",
  "category": "Community",
  "date": "2027-01-15T18:00:00.000Z",
  "location": "City Hall",
  "total_seats": 100,
  "price": 12.5
}
```

`date` must be an ISO datetime; `total_seats` must be a positive integer; `price` must be non-negative. `PATCH` accepts any non-empty subset of these fields. Event responses include the event fields, including `available_seats`, `organizer_id`, `created_at`, and `updated_at`. `GET /api/v1/events/:id` also returns an `organizer` object with `id`, `name`, and `email`.

### Bookings

| Method | Path | Access | Success status | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/bookings` | Authenticated user | `201` | Book tickets. Organizers cannot book their own events. |
| `GET` | `/api/v1/bookings` | Authenticated user | `200` | List the current user's bookings. |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking owner | `200` | Cancel a booking and return its tickets to the event's available seats. |

Booking body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Both fields must be positive integers. Booking-list `data` is an array of bookings with `id`, nested event details (`id`, `title`, `date`, `location`), `tickets_booked`, `total_price`, `status`, and `created_at`.

## Database integrity

The database schema is initialized by the application and enforces, among other rules:

- Required fields, unique user emails, and valid user roles and booking statuses
- Foreign keys between events, users, and bookings
- Positive seat and ticket counts, available seats not exceeding total seats, and non-negative prices
- Cascade deletion of an event's bookings when the event is deleted
- A database trigger that prevents deleting an event while it has confirmed bookings
- A database trigger that calculates booking `total_price` from the event price and ticket count on insert
- Database triggers that refresh `updated_at` whenever a user, event, or booking is updated

## Project structure

```text
src/
  config/       Environment and PostgreSQL setup
  middleware/   Authentication, validation, and error handling
  modules/
    auth/       Signup and login
    event/      Event endpoints and business logic
    booking/    Booking endpoints and seat management
  utils/        Shared errors, responses, and token helpers
  app.ts        Express application and API routes
  server.ts     Database initialization and server startup
```

## License

ISC