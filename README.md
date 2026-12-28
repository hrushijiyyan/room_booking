# Room Booking

A MERN app for booking meeting rooms in 30-minute slots. It solves a common office problem: two people taking the same room at the same time.

## Features

- Register and log in (JWT, passwords hashed with bcrypt)
- Filter rooms by group size
- See and book available 30-minute slots
- Double bookings are blocked by the database, even for simultaneous requests
- View and cancel your own upcoming bookings
- View your booking history

## Tech stack

MongoDB, Mongoose, Express, React (Vite), Node.js

## Architecture

```
React (port 5173) --/api--> Express (port 5000) --Mongoose--> MongoDB
```

```
client/src/     App, Login, Bookings, History, api.js (all server calls)
server/
  routes/       maps URLs to controllers
  middleware/   checks the JWT
  controllers/  request validation and logic
  models/       User, Room, Booking
  scripts/      adds the rooms
  tests/        API tests
```

**Preventing double bookings:** `Booking` has a unique index on `{ room, startTime }`. Every slot is 30 minutes and starts on :00 or :30, so MongoDB rejects a second booking for the same slot and the API returns `409`.

## API

All routes except register and login need `Authorization: Bearer <token>`.

| Method | URL | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Get a token |
| GET | `/api/rooms` | List rooms |
| GET | `/api/rooms/:roomId/availability?from=<ISO date>` | Slots for one day |
| POST | `/api/bookings` | Book a slot |
| GET | `/api/bookings/mine` | Upcoming bookings |
| GET | `/api/bookings/history` | Past bookings |
| DELETE | `/api/bookings/:id` | Cancel your booking |

## Installation

Requires Node.js 20.19 or later, MongoDB running locally, and Git.

```bash
git clone https://github.com/hrushijiyyan/room_booking.git
cd room_booking/server
npm install
```

Create `server/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/roombooking
PORT=5000
JWT_SECRET=any_long_random_string
```

Start the server:

```bash
npm run seed:rooms
node server.js
```

In a second terminal, from the project folder:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Screenshots

| Login | Register |
|---|---|
| ![Login](screenshots/login.png) | ![Register](screenshots/register.png) |

### A booked slot is blocked for other users

John has bookings; a second user (Test) sees those times crossed out and cannot book them.

| John | Test user |
|---|---|
| ![John, Conference Room](screenshots/john-conference.png) | ![Test user, Conference Room](screenshots/test-conference.png) |
| ![John, Meeting Room A](screenshots/john-meeting-a.png) | ![Test user, Meeting Room A](screenshots/test-meeting-a.png) |

### Booking history

![History](screenshots/history.png)

### API tests

![Three passing tests](screenshots/tests.png)

## Testing

With the server running:

```bash
cd server
npm test
```

The API tests cover:

- A wrong password returns `401`
- Two simultaneous bookings of one slot give one `201` and one `409`
- A user cannot cancel another user's booking (`404`)

The test users stay in the database; their upcoming bookings are deleted after each run. Login, booking and cancelling were also checked by hand in the browser.

## Known limitations

- Anyone can register, and there are no admin roles; rooms are added by a script
- No limit on how many slots one user can book
- No rate limiting on login, and only a minimum password length
- The token is stored in `localStorage`
- Cancelled bookings are deleted, so they do not appear in History
- Time zones offset by 15 or 45 minutes are not supported
- The tests cover the API only and use the development database

## Code0 usage

I used Code0 with free OpenRouter models. I also used another AI assistant for guidance and for much of the code.

### 1. Planning the booking feature
- **Help:** Code0 produced a plan for rooms, bookings, availability and cancelling.
- **Verified:** The first plan checked for a conflict and then created the booking, so two requests could both pass the check.
- **Outcome:** I had the plan revised to use a unique index. A test with simultaneous requests gave one booking and one refusal.

![Approved plan using a unique index](screenshots/code0-plan.png)

### 2. Building the models
- **Help:** Code0 updated the error handler, added the Room and Booking models and a room seed script, and started the routes.
- **Verified:** I checked the unique index in the Booking model and ran the seed script.
- **Outcome:** The free model looped and then reached its daily limit, so I completed the controller and routes outside Code0. The seed script and error handler were changed later.

![Three of four tasks done, then the daily limit](screenshots/code0-build.png)

### 3. Security review
- **Help:** Code0 reviewed authentication and booking and listed risks.
- **Verified:** One report said unsigned or expired tokens would be accepted. `jsonwebtoken` rejects both, so that claim was wrong.
- **Outcome:** I added a startup check for a missing `JWT_SECRET`. Rate limiting and password rules remain limitations.

![Code0 findings](screenshots/code0-security.png)

![Unsigned and expired tokens are rejected](screenshots/token-check.png)

### 4. Writing tests
- **Help:** Code0 wrote the first version of the API tests.
- **Verified:** I ran them and changed the `409` response to `400` to confirm a test would fail. This showed that a failed run left a booking behind, which broke later runs. Code0 had also read `.env` and hung while starting the server.
- **Outcome:** I stopped it, replaced the secret, and replaced the test file with a version that uses a new slot each run and always cleans up.

![Test file written, .env read, server start hanging](screenshots/code0-tests.png)
