# EventHive API

A TypeScript and Express REST API for community events and ticket bookings. It uses PostgreSQL for persistence, `pg` parameterized queries, JWT authentication, role-based access control, and bcrypt password hashing.

## Project links

- **Live API:** https://event-management-nine-jet.vercel.app/
- **Interview video:** https://drive.google.com/drive/folders/17fxajl91T4LmGqxfQgMVBHAuhca7ty7D?usp=sharing

Replace both placeholders before submitting the project. The video link should be viewable by anyone with the link.

## Technology

- Node.js LTS
- TypeScript (strict mode)
- Express 5
- PostgreSQL with `pg`
- JWT authentication
- bcrypt password hashing

## Run locally

### Prerequisites

- Node.js LTS and npm
- A PostgreSQL database

### Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. The current `dev` script uses `tsx`, but `tsx` is not listed in `package.json`. Add it as a development dependency:

   ```sh
   npm install --save-dev tsx
   ```

3. Copy `.env.example` to `.env` and set your local database URL and a private JWT secret.

4. Start the development server:

   ```sh
   npm run dev
   ```

The development script starts `src/server.ts` with `tsx watch`. The API listens on the configured `PORT` (default `3000`). Database tables are initialized by the application at startup.

Do not commit `.env` or share its secrets. `.env.example` contains placeholders only.

## Environment variables

| Variable         | Required | Description                         |
| ---------------- | -------: | ----------------------------------- |
| `DATABASE_URL`   |      Yes | PostgreSQL connection string        |
| `JWT_SECRET`     |      Yes | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` |       No | Token lifetime; defaults to `7d`    |
| `PORT`           |       No | HTTP port; defaults to `3000`       |

Example:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME
JWT_SECRET=replace-with-a-private-random-secret
JWT_EXPIRES_IN=7d
PORT=3000
```

## Authentication and permissions

Signup and login are public. Protected endpoints require a JWT in the `Authorization` header. Both formats are accepted:

```http
Authorization: Bearer <JWT_TOKEN>
```

```http
Authorization: <JWT_TOKEN>
```

Roles:

- **Attendee:** browse events, book events, view their own bookings, and cancel their own bookings.
- **Organizer:** attendee permissions, except they cannot book their own event; they can create, update, and delete their own events.

Never send `attendee_id` or `organizer_id` as a substitute for the authenticated user. The API obtains the user ID from the verified token.

## API

Local base URL: `http://localhost:3000`

Success responses use this general structure:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Validation errors use this structure:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "field_name",
      "message": "Explanation of the validation error"
    }
  ]
}
```

### 1. Register

`POST /api/v1/auth/signup` — Public

Request:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Allowed roles are `attendee` and `organizer`.

Success: **201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: **400** validation failure; **409** email already registered.

### 2. Log in

`POST /api/v1/auth/login` — Public

Request:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success: **200 OK**. Save the returned token and send it as the `Authorization` header for protected endpoints.

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: **400** validation failure; **401** invalid email or password.

### 3. Create an event

`POST /api/v1/events` — Organizer only; requires JWT.

Request:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TypeScript patterns.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

`organizer_id` and `available_seats` are not accepted from the client. The organizer is taken from the token, and available seats are initialized to `total_seats`.

Success: **201 Created**, with the created event as `data`. PostgreSQL `NUMERIC` prices are returned as decimal strings, for example `"1500.00"`.

Errors: **400** validation failure; **401** missing/invalid token; **403** wrong role.

### 4. Get all events (optional search)

`GET /api/v1/events` — Public

Optional query parameter: `search`. It matches part of an event title or description without case sensitivity.

```http
GET /api/v1/events?search=typescript
```

Without `search`, all events are returned newest first. Success: **200 OK**, with an array in `data`. No matches returns `"data": []`.

### 5. Get one event

`GET /api/v1/events/:id` — Public

Example: `GET /api/v1/events/1`

Success: **200 OK**. `data` contains the event and organizer details:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TypeScript patterns.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: **400** invalid ID; **404** event not found.

### 6. Update an event

`PATCH /api/v1/events/:id` — The owning organizer only; requires JWT.

Send at least one updatable field. Omitted fields remain unchanged. Allowed fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, and `price`.

Example:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

When `total_seats` changes, confirmed tickets are counted and `available_seats` becomes the new capacity minus tickets sold. A capacity below the number of confirmed tickets is rejected. Changing the event price does not change existing bookings' `total_price`.

Success: **200 OK**, with the updated event as `data`.

Errors: **400** validation failure or capacity below tickets sold; **401** missing/invalid token; **403** caller does not own the event; **404** event not found.

### 7. Delete an event

`DELETE /api/v1/events/:id` — The owning organizer only; requires JWT. No request body.

Events with confirmed bookings cannot be deleted. If no confirmed bookings exist, the event is deleted and its remaining cancelled bookings are removed by the database cascade rule.

Success: **200 OK**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors: **400** event has confirmed bookings; **401** missing/invalid token; **403** caller does not own the event; **404** event not found.

### 8. Book event tickets

`POST /api/v1/bookings` — Attendee or organizer; requires JWT.

Request:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The user ID comes from the token. The API rejects booking one's own event, past events, and insufficient seats. It calculates `total_price` from the event's current price and decrements available seats.

Success: **201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors: **400** invalid booking input, insufficient seats, or event already passed; **401** missing/invalid token; **403** organizer tries to book their own event; **404** event not found.

### 9. Get the current user's bookings

`GET /api/v1/bookings` — Any authenticated user; requires JWT. No request body or ID parameter.

The API returns only bookings belonging to the authenticated user, newest first. Success: **200 OK**. `data` is an array; no bookings returns `"data": []`.

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

Error: **401** missing/invalid token.

### 10. Cancel a booking

`PATCH /api/v1/bookings/:id/cancel` — The booking owner; attendee or organizer; requires JWT. No request body.

Example: `PATCH /api/v1/bookings/1/cancel`

Cancellation changes the booking status to `cancelled` and restores its ticket count to the event's available seats. The booking's ticket count remains in its history.

Success: **200 OK**, with the updated booking as `data`.

Errors: **400** invalid ID or event already passed; **401** missing/invalid token; **403** booking belongs to another user; **404** booking not found; **409** booking already cancelled.

## Database notes

The application initializes `users`, `events`, and `bookings` tables when it starts. The schema enforces foreign keys and checks for event capacity, available seats, non-negative prices, positive ticket counts, and valid booking statuses. Booking operations update seat counts transactionally.
