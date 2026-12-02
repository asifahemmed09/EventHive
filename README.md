# EventHive

EventHive is a TypeScript and Express REST API for managing community events, attendee bookings, and ticket availability. It uses PostgreSQL for persistent storage and JWT-based authentication with attendee and organizer roles.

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
- A running PostgreSQL database and a connection URL

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   PORT=3000
   DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
   JWT_SECRET=replace-with-a-long-random-secret
   JWT_EXPIRES_IN=1d
   ```

   Replace the database URL with your PostgreSQL credentials and database name. Keep `.env` private; it is excluded from version control.

3. Start the development server:

   ```bash
   npm run dev
   ```

   On startup, EventHive connects to PostgreSQL, creates the required tables and triggers if needed, and starts the API on the configured port.

## API

All routes are prefixed with `/api/v1`. Protected routes accept the JWT in either authorization-header format:

```http
Authorization: Bearer <token>
Authorization: <token>
```

### Authentication

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | Public | Register an attendee or organizer. Role defaults to `attendee`. |
| `POST` | `/auth/login` | Public | Log in and receive a JWT. |

### Events

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/events` | Public | List events. Optionally search titles and descriptions with `?search=<term>`. |
| `GET` | `/events/:id` | Public | Get an event and its organizer details. |
| `POST` | `/events` | Organizer | Create an event. |
| `PATCH` | `/events/:id` | Event's organizer | Update an event. |
| `DELETE` | `/events/:id` | Event's organizer | Delete an event if it has no confirmed bookings. |

### Bookings

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/bookings` | Authenticated user | Book tickets for an event. Organizers cannot book their own events. |
| `GET` | `/bookings` | Authenticated user | List the current user's bookings. |
| `PATCH` | `/bookings/:id/cancel` | Booking owner | Cancel a booking and return its tickets to the event's available seats. |

Request bodies are JSON. Signup accepts `name`, `email`, `password`, and optional `role` (`attendee` or `organizer`). Login accepts `email` and `password`. Event creation accepts `title`, `description`, `category`, an ISO datetime `date`, `location`, positive integer `total_seats`, and non-negative `price`. Booking accepts a positive integer `event_id` and `tickets_booked`.

API responses use a consistent JSON envelope containing `success`, `message`, and (when applicable) `data`.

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